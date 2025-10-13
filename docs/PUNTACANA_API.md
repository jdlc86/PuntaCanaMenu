# API de Punta Cana - Sistema de Autenticación con qrID

## Descripción General

El sistema de API de Punta Cana proporciona endpoints para validar códigos QR y generar tokens JWT que autentican mesas en el restaurante. Esta funcionalidad se ejecuta completamente en Vercel Edge Runtime.

**🔐 Arquitectura de Seguridad:**
- Los códigos QR contienen solo un `qrID` de 128 bits (alta entropía)
- La URL del QR es **visible** (no codificada): `https://puntacana.allaiso.com/menu/r?qrID=abc123...`
- La **fuente de verdad es la base de datos**: toda la información de la mesa se obtiene consultando con el `qrID`
- El token JWT se genera **fresco** en cada escaneo con `iat` y `exp` actuales

**🏢 Arquitectura Multi-Restaurante (Subdominios):**
- Cada restaurante es un **proyecto separado en Vercel con su propio dominio**
- El mismo código funciona para todos los restaurantes (solo cambia `APP_URL`)
- **URL del QR:** `https://puntacana.allaiso.com/menu/r?qrID=...` (el dominio identifica el restaurante)
- **URL de redirección:** `https://puntacana.allaiso.com/?token=...` (raíz del dominio)
- **NO se necesita `RESTAURANT_SLUG` en las rutas** (el dominio ya identifica el restaurante)

**Ejemplos de configuración:**

**Proyecto "Punta Cana" en Vercel:**
- Dominio: `https://puntacana.allaiso.com` (o `https://allaiso.com`)
- Variable: `APP_URL=https://puntacana.allaiso.com`
- QR: `https://puntacana.allaiso.com/menu/r?qrID=...`
- Redirige a: `https://puntacana.allaiso.com/?token=...`

**Proyecto "Madrid" en Vercel:**
- Dominio: `https://madrid.allaiso.com`
- Variable: `APP_URL=https://madrid.allaiso.com`
- QR: `https://madrid.allaiso.com/menu/r?qrID=...`
- Redirige a: `https://madrid.allaiso.com/?token=...`

## ¿Qué información va en el QR?

**🔓 URL Visible:** Los códigos QR contienen una URL simple con solo el parámetro `qrID`.

### Contenido del QR impreso:
\`\`\`
https://puntacana.allaiso.com/menu/r?qrID=a1b2c3d4e5f6789012345678901234567890abcdef
\`\`\`

**Nota Importante:** 
- El dominio del QR identifica el restaurante (ej: `puntacana.allaiso.com`, `madrid.allaiso.com`)
- Cada proyecto en Vercel tiene su propio dominio configurado en `APP_URL`
- NO se necesita slug del restaurante en la ruta (el dominio ya lo identifica)

### Información del qrID:
- **Formato:** 128 bits = 16 bytes = 32 caracteres hexadecimales
- **Ejemplo:** `a1b2c3d4e5f6789012345678901234567890abcdef`
- **Entropía:** Alta (2^128 combinaciones posibles)
- **Almacenamiento:** Columna `qr_id` en tabla `tables` de Supabase

### ¿Por qué usar qrID de alta entropía?

✅ **Seguridad:** 128 bits de entropía hacen imposible adivinar o generar QRs falsos
✅ **Simplicidad:** URL visible y fácil de debuggear
✅ **Fuente de verdad:** Toda la información viene de la base de datos
✅ **Permanente:** El QR nunca expira (el token JWT sí)
✅ **Flexible:** Puedes cambiar `order_type` o `status` en la BD sin regenerar el QR

### Flujo de validación:

\`\`\`
Cliente escanea QR
↓
URL: https://puntacana.allaiso.com/menu/r?qrID=abc123...
↓
Edge recibe qrID
↓
Consulta base de datos:
SELECT table_number, status FROM tables WHERE qr_id='abc123...'
↓
Valida:
✓ Mesa existe
✓ status = 'available'
↓
Determina order_type del table_number:
✓ "Mesa: ONLINE" → order_type = "O"
✓ "Mesa: CAMARERO" → order_type = "C"
✓ Cualquier otro → order_type = "R"
↓
Genera token JWT fresco con:
- table_id (de la BD)
- order_type (determinado del nombre de mesa)
- iat (actual)
- exp (actual + TOKEN_TTL_SECONDS)
↓
Redirige a: https://puntacana.allaiso.com/?token=eyJ...
(raíz del dominio, sin slug en la ruta)
\`\`\`

## Arquitectura

### Convención de Nombres de Mesa y Order Type

El sistema **NO** almacena el `order_type` en una columna de la base de datos. En su lugar, el `order_type` se determina automáticamente basándose en el nombre de la mesa (`table_number`):

| Nombre de Mesa | Order Type | Descripción |
|----------------|------------|-------------|
| `"Mesa: ONLINE"` | `O` | Online/Takeaway (para llevar) |
| `"Mesa: CAMARERO"` | `C` | Counter/Staff (personal) |
| Cualquier otro | `R` | Restaurant/Dine-in (comer en el restaurante) |

**Ejemplos:**
- `"Mesa: 1"` → `order_type = "R"`
- `"Mesa: 5"` → `order_type = "R"`
- `"Mesa: ONLINE"` → `order_type = "O"`
- `"Mesa: CAMARERO"` → `order_type = "C"`

**Ventajas de esta convención:**
- ✅ Simplifica el esquema de base de datos (no necesita columna `order_type`)
- ✅ Fácil de entender y mantener
- ✅ Nombres reservados claros y semánticos
- ✅ Flexible para agregar nuevos tipos en el futuro

### Esquema de Base de Datos

#### Tabla `tables`

\`\`\`sql
CREATE TABLE tables (
  id SERIAL PRIMARY KEY,
  table_number VARCHAR(50) NOT NULL UNIQUE,  -- Determina el order_type
  qr_id VARCHAR(64) UNIQUE,                  -- 128-bit high-entropy QR identifier
  status VARCHAR(20) DEFAULT 'available',     -- available, occupied, reserved, inactive
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tables_qr_id ON tables(qr_id);
CREATE INDEX idx_tables_status ON tables(status);
\`\`\`

**Columnas importantes:**
- `table_number`: Nombre de la mesa que determina el `order_type`
  - `"Mesa: ONLINE"` → `order_type = "O"`
  - `"Mesa: CAMARERO"` → `order_type = "C"`
  - Cualquier otro → `order_type = "R"`
- `qr_id`: Identificador único de 128 bits para el QR (32 caracteres hex)
- `status`: Estado de la mesa (available, occupied, reserved, inactive)

### Utilidades Core

#### `/lib/edge-jwt.ts`
Proporciona funciones para manejar JWT con algoritmo HS256 usando Web Crypto API.

**Estructura del payload JWT:**
\`\`\`typescript
{
  table_id: string,          // Número de mesa (de la BD)
  order_type: "R"|"O"|"C",   // Tipo de orden (determinado del nombre de mesa)
  iat: number,               // Timestamp de emisión (actual)
  exp: number                // Timestamp de expiración (iat + TOKEN_TTL_SECONDS)
}
\`\`\`

### Endpoints de API

#### 1. Validar QR y Generar Token
**Endpoint:** `GET /menu/r`

**Descripción:** Recibe un `qrID`, consulta la base de datos para obtener información de la mesa, valida que esté disponible, y genera un token JWT fresco.

**Parámetros de query:**
- `qrID` (requerido): ID único del QR de 128 bits

**Ejemplo de uso:**
\`\`\`bash
# Cliente escanea QR y accede a:
curl -L "https://puntacana.allaiso.com/menu/r?qrID=a1b2c3d4e5f6789012345678901234567890abcdef"
\`\`\`

**Flujo:**
1. Cliente escanea QR con URL: `https://puntacana.allaiso.com/menu/r?qrID=abc123...`
2. Edge consulta BD: `SELECT table_number, status FROM tables WHERE qr_id='abc123...'`
3. Valida que la mesa existe y `status = 'available'`
4. Determina `order_type` del `table_number`:
   - Si `table_number = "Mesa: ONLINE"` → `order_type = "O"`
   - Si `table_number = "Mesa: CAMARERO"` → `order_type = "C"`
   - Cualquier otro → `order_type = "R"`
5. Genera token JWT fresco con información de la BD
6. Redirige (302) a: `https://puntacana.allaiso.com/?token=...` (raíz del dominio)

**Códigos de respuesta:**
- `302`: Redirección exitosa con token
- `400`: Falta parámetro `qrID`
- `404`: Mesa no encontrada (qrID no existe en BD)
- `403`: Mesa no disponible (status != 'available')
- `500`: Error de configuración o sistema

**Páginas de error:**
- Multiidioma (español, inglés, francés)
- Detecta idioma del navegador automáticamente
- Diseño profesional y responsive

---

## Variables de Entorno

| Variable | Descripción | Ejemplo | Requerido |
|----------|-------------|---------|-----------|
| `JWT_SECRET` | Secreto para firmar/verificar tokens JWT | `mi-secreto-super-seguro-2024` | ✅ Sí |
| `APP_URL` | URL completa del dominio de este restaurante | `https://puntacana.allaiso.com` | ✅ Sí |
| `TOKEN_TTL_SECONDS` | Tiempo de vida del token en segundos | `86400` (24h) | ❌ No (default: 86400) |

**Configuración Multi-Restaurante (Subdominios):**

Cada proyecto en Vercel representa un restaurante diferente con su propio dominio. Solo necesitas cambiar la variable `APP_URL`:

**Proyecto "Punta Cana":**
\`\`\`env
APP_URL=https://puntacana.allaiso.com
RESTAURANT_SLUG=puntacana

# Variables de Supabase
SUPABASE_URL=https://tu-proyecto-puntacana.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# JWT
JWT_SECRET=tu-secret-puntacana-2024
TOKEN_TTL_SECONDS=86400

# Otras variables...
\`\`\`

**Proyecto "Madrid":**
\`\`\`env
APP_URL=https://madrid.allaiso.com
RESTAURANT_SLUG=madrid

# Variables de Supabase (pueden ser las mismas o diferentes)
SUPABASE_URL=https://tu-proyecto-madrid.supabase.co
# ... resto de variables
\`\`\`

**URLs resultantes:**

**Punta Cana:**
- QR impreso: `https://puntacana.allaiso.com/menu/r?qrID=abc123...`
- Redirige a: `https://puntacana.allaiso.com/?token=eyJ...`

**Madrid:**
- QR impreso: `https://madrid.allaiso.com/menu/r?qrID=xyz789...`
- Redirige a: `https://madrid.allaiso.com/?token=eyJ...`

**Ventajas de esta arquitectura:**
- ✅ El código es completamente reutilizable entre restaurantes
- ✅ Solo cambias `APP_URL` por proyecto
- ✅ URLs profesionales con subdominios propios
- ✅ El dominio identifica el restaurante (no se necesita slug en rutas)
- ✅ Aislamiento completo entre restaurantes
- ✅ Mejor SEO (cada restaurante tiene su propio dominio)

---

## Helper para Generación de QR

### Script de Generación de URLs

Para facilitar la generación de códigos QR para mesas, se proporciona un helper script.

#### Ubicación
`scripts/generate-qr-url.ts`

#### Descripción
Este script genera la URL que debe ser codificada en el código QR impreso. La URL contiene **solo el parámetro qrID** (128 bits de alta entropía).

**Ventajas de este enfoque:**
- ✅ Los QRs impresos son **permanentes** y nunca expiran
- ✅ La URL es **visible** y fácil de debuggear
- ✅ El `qrID` de 128 bits previene QRs falsos
- ✅ La **fuente de verdad es la base de datos**
- ✅ El token JWT se genera **fresco** en cada escaneo
- ✅ Simplifica el esquema de base de datos (no necesita columna `order_type`)
- ✅ Fácil de entender y mantener
- ✅ Nombres reservados claros y semánticos
- ✅ Flexible para agregar nuevos tipos en el futuro
- ✅ **Reutilizable entre restaurantes** (solo cambia `APP_URL`)

#### Uso desde CLI

\`\`\`bash
# Sintaxis básica
node scripts/generate-qr-url.ts "<table_number>"

# Ejemplos
node scripts/generate-qr-url.ts "Mesa: 5"         # Mesa 5, dine-in (R)
node scripts/generate-qr-url.ts "Mesa: ONLINE"    # Online/Takeaway (O)
node scripts/generate-qr-url.ts "Mesa: CAMARERO"  # Counter/Staff (C)
\`\`\`

**Salida:**
\`\`\`
🔄 Generando URL de QR permanente para "Mesa: 5"...
   qrID (128 bits): a1b2c3d4e5f6789012345678901234567890abcdef

✅ URL generada exitosamente:

https://puntacana.allaiso.com/menu/r?qrID=a1b2c3d4e5f6789012345678901234567890abcdef

📱 Usa esta URL para generar el código QR impreso
⏰ Este QR es PERMANENTE y NUNCA EXPIRA
🔓 La URL es VISIBLE (no codificada)
🔐 El qrID de 128 bits previene QRs falsos
📊 La fuente de verdad es la base de datos
🍽️  Order Type: R (determinado automáticamente del nombre de mesa)
🏢 Dominio: https://puntacana.allaiso.com (de variable de entorno APP_URL)
🔄 Redirige a: https://puntacana.allaiso.com/?token=...

⚠️  IMPORTANTE: Guarda este qrID en la base de datos:
   UPDATE tables
   SET qr_id = 'a1b2c3d4e5f6789012345678901234567890abcdef',
       status = 'available'
   WHERE table_number = 'Mesa: 5';
\`\`\`

**Paso 3: Construir URL del QR**

\`\`\`javascript
// Lee APP_URL de variable de entorno (dominio completo del restaurante)
const appUrl = process.env.APP_URL || 'https://puntacana.allaiso.com'

// La URL del QR usa el dominio del restaurante
const qrUrl = `${appUrl}/menu/r?qrID=${qrId}`
// qrUrl: "https://puntacana.allaiso.com/menu/r?qrID=a1b2c3d4..."

// La redirección va a la raíz del dominio (sin slug)
// redirectUrl: "https://puntacana.allaiso.com/?token=..."
\`\`\`

**Ejemplo completo:**

\`\`\`javascript
async function generateTableQR(tableNumber) {
  // 1. Generar qrID de 128 bits
  const qrId = randomBytes(16).toString('hex')
  
  // 2. Guardar en base de datos (NO necesitas order_type)
  await supabase
    .from('tables')
    .update({ 
      qr_id: qrId,
      status: 'available'
    })
    .eq('table_number', tableNumber)
  
  // 3. Construir URL del QR (usa el dominio del restaurante)
  const appUrl = process.env.APP_URL || 'https://puntacana.allaiso.com'
  const qrUrl = `${appUrl}/menu/r?qrID=${qrId}`
  
  // 4. Generar QR
  const qrImage = await QRCode.toDataURL(qrUrl)
  
  // 5. Determinar order_type (para logging)
  const orderType = tableNumber.toUpperCase() === 'MESA: ONLINE' ? 'O' :
                    tableNumber.toUpperCase() === 'MESA: CAMARERO' ? 'C' : 'R'
  
  console.log(`✅ QR generado para ${tableNumber}`)
  console.log(`   qrID: ${qrId}`)
  console.log(`   URL del QR: ${qrUrl}`)
  console.log(`   Order Type: ${orderType} (determinado del nombre)`)
  console.log(`   Dominio: ${appUrl}`)
  console.log(`   Redirige a: ${appUrl}/?token=...`)
  
  return { qrImage, qrId, qrUrl, orderType }
}
\`\`\`

---

## Testing

### Test de validación de QR:
\`\`\`bash
# Primero, genera un qrID y guárdalo en la BD
node scripts/generate-qr-url.ts "Mesa: 5"

# Luego, prueba la URL generada
curl -I "https://puntacana.allaiso.com/menu/r?qrID=a1b2c3d4..."
# Debe devolver 302 con Location: https://puntacana.allaiso.com/?token=...
\`\`\`

### Test de mesa no encontrada:
\`\`\`bash
curl -I "https://puntacana.allaiso.com/menu/r?qrID=invalid123"
# Debe devolver 404 con página de error
\`\`\`

### Test de mesa no disponible:
\`\`\`bash
# Primero, cambia el status de la mesa en la BD
UPDATE tables SET status = 'occupied' WHERE table_number = 'Mesa: 5';

# Luego, prueba el QR
curl -I "https://puntacana.allaiso.com/menu/r?qrID=a1b2c3d4..."
# Debe devolver 403 con página de error
\`\`\`

---

## Troubleshooting

### Supabase Realtime No Funciona

**Síntomas:**
- Los logs muestran `CHANNEL_ERROR` o `Realtime not connected`
- Los cambios en el menú no se actualizan automáticamente
- El sistema usa polling como fallback

**Causas comunes:**

1. **Credenciales hardcodeadas en el código** (RESUELTO)
   - **Problema:** El código estaba usando credenciales de Supabase hardcodeadas en lugar de variables de entorno
   - **Solución:** Actualizado para usar el cliente de Supabase correcto con variables de entorno
   - **Archivo afectado:** `lib/useMenu.ts`

2. **Políticas RLS faltantes**
   - **Problema:** Las tablas no tienen políticas RLS que permitan suscripciones Realtime
   - **Solución:** Ejecuta el script SQL para habilitar Realtime:
   
   \`\`\`bash
   # Ejecuta en Supabase SQL Editor
   psql -f scripts/03-enable-realtime.sql
   \`\`\`
   
   O ejecuta manualmente en Supabase:
   
   \`\`\`sql
   -- Permitir suscripciones Realtime en la tabla orders
   create policy "Allow realtime for all"
   on orders
   for select
   using (true);
   
   -- Permitir suscripciones Realtime en la tabla menu_items
   create policy "Allow realtime for menu_items"
   on menu_items
   for select
   using (true);
   \`\`\`

3. **Realtime no habilitado en Supabase**
   - **Problema:** Realtime no está habilitado para las tablas en el dashboard de Supabase
   - **Solución:** 
     1. Ve a Supabase Dashboard → Settings → Database → Replication
     2. Habilita Realtime para las tablas: `orders`, `menu_items`, `tables`, `announcements`
     3. Guarda los cambios

4. **Dominio no autorizado**
   - **Problema:** El dominio de la aplicación no está autorizado en Supabase
   - **Solución:**
     1. Ve a Supabase Dashboard → Settings → API
     2. Agrega tu dominio a "Site URL" y "Redirect URLs"
     3. Ejemplo: `https://puntacana.allaiso.com`

**Verificación:**

Después de aplicar las soluciones, verifica que Realtime funcione:

1. Abre la consola del navegador
2. Busca el mensaje: `[v0] useMenu: Subscription status: SUBSCRIBED`
3. Si ves `CHANNEL_ERROR`, revisa los pasos anteriores

**Fallback automático:**

Si Realtime no funciona, el sistema automáticamente usa polling (consultas cada 30 segundos) como fallback. Esto funciona pero es menos eficiente.

### Error: "JWT_SECRET not configured"
**Solución:** Configura la variable de entorno `JWT_SECRET` en Vercel

### Error: "APP_URL not configured"
**Solución:** Configura la variable de entorno `APP_URL` en Vercel

### Error: "QR Code Missing"
**Solución:** Verifica que la URL del QR incluya el parámetro `qrID`

### Error: "Table Not Found"
**Solución:** Verifica que el `qrID` existe en la tabla `tables` de la base de datos

### Error: "Table Not Available"
**Solución:** Verifica que el `status` de la mesa sea `'available'` en la base de datos

---

## Migración desde Sistema Anterior

Si estás migrando desde un sistema que usaba tokens JWT en el QR:

**Antes:**
\`\`\`
QR: https://allaiso.com/puntacana/menu/r?token=eyJ...
Token contiene: table_id, order_type, qr_id, iat, exp
\`\`\`

**Ahora:**
\`\`\`
QR: https://puntacana.allaiso.com/menu/r?qrID=abc123...
BD contiene: table_number, status, qr_id
Redirección: https://puntacana.allaiso.com/?token=eyJ...
\`\`\`

**Pasos de migración:**

1. Ejecuta el script de migración SQL:
   \`\`\`bash
   # Agrega columnas qr_id y status a la tabla tables
   # NO agrega order_type (se determina del table_number)
   psql -f scripts/02-add-qr-columns.sql
   \`\`\`

2. Asegúrate de que las mesas especiales tengan los nombres correctos:
   \`\`\`sql
   -- Mesa para pedidos online/takeaway
   UPDATE tables SET table_number = 'Mesa: ONLINE' WHERE id = 999;
   
   -- Mesa para personal/camarero
   UPDATE tables SET table_number = 'Mesa: CAMARERO' WHERE id = 998;
   \`\`\`

3. Genera nuevos qrIDs para todas las mesas:
   \`\`\`bash
   # Mesas normales (dine-in)
   for i in {1..20}; do
     node scripts/generate-qr-url.ts "Mesa: $i"
   done
   
   # Mesa online
   node scripts/generate-qr-url.ts "Mesa: ONLINE"
   
   # Mesa camarero
   node scripts/generate-qr-url.ts "Mesa: CAMARERO"
   \`\`\`

4. Imprime nuevos códigos QR con las URLs generadas

5. Reemplaza los QRs antiguos por los nuevos

## 📦 Deployment en Vercel

### Configuración Multi-Restaurante con Subdominios

Cada restaurante es un proyecto separado en Vercel con su propio dominio. Esta arquitectura permite:
- ✅ Aislamiento completo entre restaurantes
- ✅ URLs profesionales con subdominios propios
- ✅ Código reutilizable (solo cambia `APP_URL`)
- ✅ Mejor SEO (cada restaurante tiene su propio dominio)

### 1. Crear Proyectos en Vercel

Para cada restaurante, crea un proyecto independiente:

**Proyecto "Punta Cana":**
1. Ve a Vercel Dashboard → "Add New" → "Project"
2. Conecta el repositorio de GitHub
3. Nombre del proyecto: `puntacana-menu` (o el que prefieras)

**Proyecto "Madrid":**
1. Repite el proceso para crear otro proyecto
2. Nombre del proyecto: `madrid-menu`

### 2. Configurar Dominios Personalizados en Vercel

En cada proyecto de Vercel:

**Proyecto "Punta Cana":**
1. Ve a Project Settings → Domains
2. Agrega el dominio: `puntacana.allaiso.com` (o `allaiso.com` como principal)
3. Vercel te proporcionará los registros DNS necesarios

**Proyecto "Madrid":**
1. Ve a Project Settings → Domains
2. Agrega el dominio: `madrid.allaiso.com`
3. Vercel te proporcionará los registros DNS necesarios

### 3. Configurar DNS en tu Proveedor de Dominio

En tu proveedor de DNS (donde compraste `allaiso.com`), agrega los siguientes registros:

| Tipo  | Nombre    | Valor                  | Descripción |
|-------|-----------|------------------------|-------------|
| CNAME | puntacana | cname.vercel-dns.com   | Subdominio para restaurante Punta Cana |
| CNAME | madrid    | cname.vercel-dns.com   | Subdominio para restaurante Madrid |
| A     | @         | 76.76.21.21            | Dominio principal (opcional, si quieres usar allaiso.com) |

**Notas importantes:**
- Los valores exactos pueden variar según Vercel te indique al agregar el dominio
- El registro A (`@`) es opcional y solo necesario si quieres que `allaiso.com` (sin subdominio) apunte a uno de los restaurantes
- Los cambios DNS pueden tardar hasta 48 horas en propagarse (usualmente 5-10 minutos)
- Verifica la configuración en Vercel después de agregar los registros DNS

**Ejemplo de configuración en proveedor DNS:**

\`\`\`
# Registros DNS para allaiso.com

# Subdominio para Punta Cana
CNAME   puntacana   cname.vercel-dns.com   TTL: 3600

# Subdominio para Madrid  
CNAME   madrid      cname.vercel-dns.com   TTL: 3600

# Dominio principal (opcional)
A       @           76.76.21.21            TTL: 3600
\`\`\`

### 4. Configurar Variables de Entorno

En cada proyecto, ve a Project Settings → Environment Variables:

**Proyecto "Punta Cana":**
\`\`\`bash
APP_URL=https://puntacana.allaiso.com
RESTAURANT_SLUG=puntacana

# Variables de Supabase
SUPABASE_URL=https://tu-proyecto-puntacana.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# JWT
JWT_SECRET=tu-secret-puntacana-2024
TOKEN_TTL_SECONDS=86400

# Otras variables...
\`\`\`

**Proyecto "Madrid":**
\`\`\`bash
APP_URL=https://madrid.allaiso.com
RESTAURANT_SLUG=madrid

# Variables de Supabase (pueden ser las mismas o diferentes)
SUPABASE_URL=https://tu-proyecto-madrid.supabase.co
# ... resto de variables
\`\`\`

### 5. Verificar Configuración

Después de configurar DNS y desplegar:

**Punta Cana:**
- Dominio: `https://puntacana.allaiso.com`
- QR: `https://puntacana.allaiso.com/menu/r?qrID=...`
- Redirige a: `https://puntacana.allaiso.com/?token=...`

**Madrid:**
- Dominio: `https://madrid.allaiso.com`
- QR: `https://madrid.allaiso.com/menu/r?qrID=...`
- Redirige a: `https://madrid.allaiso.com/?token=...`

### 6. Configurar Base de Datos Supabase

Tienes dos opciones:

**Opción A: Proyectos Supabase Separados (Recomendado)**
- Cada restaurante tiene su propio proyecto Supabase
- Aislamiento completo de datos
- Más seguro y escalable

**Opción B: Mismo Proyecto Supabase, Schemas Separados**
- Un solo proyecto Supabase
- Usa schemas diferentes: `puntacana.tables`, `madrid.tables`
- Más económico pero menos aislado
