# Restaurant Table Ordering System - Frontend

Sistema moderno de pedidos para restaurantes construido con Next.js 14, Supabase y autenticación JWT en Vercel.

## 🌟 Características Principales

- 📱 **Diseño Mobile-First**: Interfaz optimizada para dispositivos móviles
- 🍽️ **Menú Interactivo**: Navegación por categorías con búsqueda y filtros
- 🛒 **Carrito de Compras**: Gestión de pedidos con personalizaciones
- 💰 **Sistema de Propinas**: Cálculo automático de propinas y revisión de pedidos
- 📱 **Integración WhatsApp**: Envío de pedidos y consultas por WhatsApp
- 🖼️ **Carrusel de Imágenes**: Visualización de múltiples fotos por plato
- 🌐 **Multi-idioma**: Soporte para 5 idiomas (ES, EN, DE, FR, ZH)
- 🏷️ **Información de Alérgenos**: Visualización clara de alérgenos
- 🔐 **Autenticación JWT**: Sistema seguro de autenticación por mesa
- 🔔 **Notificaciones Push**: Alertas en tiempo real para actualizaciones
- ⏱️ **Temporizador de Sesión**: Control de tiempo de sesión por mesa
- 🎨 **Temas**: Soporte para modo claro y oscuro
- 🌴 **API Multi-Restaurante**: Endpoints especializados para cualquier restaurante

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 14 (App Router)
- **UI**: React 19, Tailwind CSS 4, shadcn/ui
- **Base de Datos**: Supabase (PostgreSQL)
- **Autenticación**: JWT en Vercel
- **Estado**: React Context API, SWR
- **Tipado**: TypeScript
- **Estilos**: Tailwind CSS 4 con componentes Radix UI
- **Iconos**: Lucide React
- **Notificaciones**: Sonner, React Hot Toast
- **Formularios**: React Hook Form + Zod
- **Analytics**: Vercel Analytics
- **Hosting**: Vercel (allaiso.com)

## 📋 Requisitos Previos

- Node.js 18+ 
- pnpm (recomendado) o npm
- Cuenta de Supabase
- Cuenta de Vercel (para deployment)

## 🚀 Instalación y Configuración

### 1. Clonar el Repositorio

\`\`\`bash
git clone <repository-url>
cd restaurant-ordering-frontend
\`\`\`

### 2. Instalar Dependencias

\`\`\`bash
pnpm install
# o
npm install
\`\`\`

### 3. Configurar Variables de Entorno

Copia el archivo de ejemplo y configura las variables:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edita `.env.local` con tus credenciales:

\`\`\`env
# Supabase Configuration
SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT Configuration
JWT_SECRET=your-jwt-secret-key
NEXT_PUBLIC_JWT_SECRET=your-jwt-secret-key
NEXT_PUBLIC_REQUIRE_JWT=false  # Set to "true" in production
TOKEN_TTL_SECONDS=3600  # Token expiration time

# Restaurant Configuration
RESTAURANT_SLUG=puntacana  # Nombre del restaurante en URLs
APP_URL=https://allaiso.com  # URL base del proyecto

# WhatsApp Configuration
NEXT_PUBLIC_WA_PHONE=1234567890  # Phone number without + or spaces
NEXT_PUBLIC_WA_ENABLE_DISH_INFO=true  # Enable info button on dishes
NEXT_PUBLIC_WA_ENABLE_ORDER_SEND=true  # Enable order sending via WhatsApp

# CORS Configuration
ALLOWED_ORIGINS=https://allaiso.com,https://www.allaiso.com
\`\`\`

### 4. Configurar Base de Datos

Ejecuta los scripts SQL en Supabase en orden:

\`\`\`bash
# 1. Crear esquema de base de datos
scripts/01_create_database_schema.sql

# 2. Poblar datos de ejemplo
scripts/02_seed_sample_data.sql

# 3. Crear vista de menú visible
scripts/03_create_menu_visible_view.sql

# 4. Habilitar Realtime en Supabase
scripts/03-enable-realtime.sql
\`\`\`

### 5. Ejecutar en Desarrollo

\`\`\`bash
pnpm dev
# o
npm run dev
\`\`\`

La aplicación estará disponible en `http://localhost:3000`

## 📱 Modos de Acceso

El sistema soporta tres tipos de pedidos (`order_type`):

### 🍽️ Tipo R - Restaurant (Mesa)
- Cliente escanea QR en la mesa del restaurante
- Acceso completo a todas las funcionalidades
- Puede llamar al camarero y pedir la cuenta
- Formato de pedido: `R-{timestamp}-{random}`

### 🌐 Tipo O - Online (Delivery/Takeaway)
- Acceso a través de gateway online
- Funciones de camarero deshabilitadas
- Solo permite hacer pedidos
- Formato de pedido: `O-{timestamp}-{random}`

### 👨‍🍳 Tipo C - Camarero (Staff)
- Acceso del personal del restaurante
- Puede hacer pedidos en nombre del cliente
- Formato de pedido: `C-{timestamp}-{random}`

## 🔐 Sistema de Autenticación JWT

### Modo Desarrollo

Para desarrollo local, el JWT es opcional:

\`\`\`env
NEXT_PUBLIC_REQUIRE_JWT=false  # o no establecer la variable
\`\`\`

Accede con parámetros URL:
\`\`\`
http://localhost:3000?mesa=5&type=R
\`\`\`

### Modo Producción

En producción, el JWT es obligatorio:

\`\`\`env
NEXT_PUBLIC_REQUIRE_JWT=true
JWT_SECRET=your-secure-secret
NEXT_PUBLIC_JWT_SECRET=your-secure-secret
\`\`\`

El flujo es:
1. Usuario escanea QR generado por el sistema
2. URL contiene token JWT: `https://allaiso.com?token=JWT_TOKEN`
3. App valida el token y extrae `table_id` y `order_type`
4. Token se almacena en `sessionStorage` para requests autenticados

Ver [docs/JWT_INTEGRATION.md](docs/JWT_INTEGRATION.md) para más detalles.

## 📱 Integración WhatsApp

El sistema integra WhatsApp para dos funcionalidades principales:

### 1. Consultas sobre Platos
- Botón de información (ℹ️) en cada plato del menú
- Envía mensaje con nombre, descripción y alérgenos
- Se puede activar/desactivar con `NEXT_PUBLIC_WA_ENABLE_DISH_INFO`

### 2. Envío de Pedidos
- Opción para enviar pedidos completos por WhatsApp
- Mensaje formateado con ID, items, precios y propina
- Se puede activar/desactivar con `NEXT_PUBLIC_WA_ENABLE_ORDER_SEND`

### Configuración

\`\`\`env
# Número de teléfono (sin + ni espacios)
NEXT_PUBLIC_WA_PHONE=34612345678

# Activar/desactivar funcionalidades
NEXT_PUBLIC_WA_ENABLE_DISH_INFO=true    # Botón info en platos
NEXT_PUBLIC_WA_ENABLE_ORDER_SEND=true   # Envío de pedidos
\`\`\`

Ver [docs/WHATSAPP_INTEGRATION.md](docs/WHATSAPP_INTEGRATION.md) para más detalles.

## 🌴 API Multi-Restaurante

El sistema incluye endpoints especializados que funcionan para cualquier restaurante mediante configuración de variables de entorno.

### Arquitectura Multi-Restaurante

Cada restaurante es un **proyecto separado en Vercel** con su propia configuración:

**Variables de entorno clave:**
- `RESTAURANT_SLUG`: Nombre del restaurante en URLs (ej: `puntacana`, `madrid`)
- `APP_URL`: URL base del proyecto (ej: `https://allaiso.com`)

**Flujo de QR:**
1. **URL del QR (genérica):** `https://allaiso.com/menu/r?qrID=abc123...`
2. **URL de redirección:** `https://allaiso.com/{RESTAURANT_SLUG}/?token=eyJ...`

**Ejemplo - Proyecto "Punta Cana":**
\`\`\`env
RESTAURANT_SLUG=puntacana
APP_URL=https://allaiso.com
\`\`\`
- QR: `https://allaiso.com/menu/r?qrID=...`
- Redirige a: `https://allaiso.com/puntacana/?token=...`

**Ejemplo - Proyecto "Madrid":**
\`\`\`env
RESTAURANT_SLUG=madrid
APP_URL=https://madrid.allaiso.com
\`\`\`
- QR: `https://madrid.allaiso.com/menu/r?qrID=...`
- Redirige a: `https://madrid.allaiso.com/madrid/?token=...`

### Endpoints Disponibles

#### `GET /menu/r`
Endpoint de validación de QR y generación de token JWT.

**Parámetros:**
- `qrID` (query): ID único del QR de 128 bits

**Flujo:**
1. Recibe qrID del QR escaneado
2. Consulta base de datos para obtener información de la mesa
3. Valida que la mesa existe y está disponible
4. Determina order_type del nombre de la mesa
5. Genera token JWT fresco
6. Redirige a `/{RESTAURANT_SLUG}/?token=...`

**Respuesta:**
- `302`: Redirección con token JWT
- `400`: Parámetro qrID faltante
- `404`: Mesa no encontrada
- `403`: Mesa no disponible

#### `GET /puntacana/menu`
Obtiene el menú completo del restaurante de Punta Cana.

**Respuesta:**
\`\`\`json
{
  "success": true,
  "data": {
    "categories": [...],
    "dishes": [...]
  }
}
\`\`\`

#### `POST /puntacana/menu/token`
Genera un token JWT para acceso autenticado.

**Body:**
\`\`\`json
{
  "table_id": "5",
  "order_type": "R"
}
\`\`\`

**Respuesta:**
\`\`\`json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
\`\`\`

#### `POST /puntacana/menu/validate`
Valida un token JWT existente.

**Body:**
\`\`\`json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
\`\`\`

**Respuesta:**
\`\`\`json
{
  "valid": true,
  "data": {
    "table_id": "5",
    "order_type": "R"
  }
}
\`\`\`

## 📁 Estructura del Proyecto

\`\`\`
├── app/
│   ├── api/              # API Routes
│   │   ├── menu/         # Endpoints de menú
│   │   │   ├── featured/ # Platos destacados
│   │   │   └── route.ts  # Menú completo
│   │   ├── puntacana/    # API específica de Punta Cana
│   │   │   └── menu/     # Endpoints de menú
│   │   │       ├── r/    # Acceso tipo Restaurant
│   │   │       ├── token/    # Generación de tokens
│   │   │       ├── validate/ # Validación de tokens
│   │   │       └── route.ts  # Menú base
│   │   ├── orders/       # Gestión de pedidos
│   │   ├── service-request/  # Llamar camarero/cuenta
│   │   ├── restaurant-config/ # Configuración del restaurante
│   │   ├── announcements/    # Anuncios y notificaciones
│   │   ├── menu-updates/     # Actualizaciones del menú
│   │   ├── push/         # Notificaciones push
│   │   │   ├── subscribe/
│   │   │   └── unsubscribe/
│   │   └── validate-token/   # Validación JWT
│   ├── admin/            # Panel de administración
│   │   └── config/       # Configuración del restaurante
│   ├── globals.css       # Estilos globales
│   ├── layout.tsx        # Layout principal
│   └── page.tsx          # Página principal
├── components/
│   ├── ui/               # Componentes shadcn/ui
│   ├── menu-browser.tsx  # Navegador de menú
│   ├── floating-cart.tsx # Carrito flotante
│   ├── order-confirmation.tsx  # Confirmación de pedido
│   ├── order-review.tsx  # Revisión de pedido
│   ├── checkout-flow.tsx # Flujo de checkout
│   └── ...
├── lib/
│   ├── supabase/         # Clientes Supabase
│   ├── table-context.tsx # Contexto de mesa/JWT
│   ├── cart-context.tsx  # Contexto de carrito
│   ├── i18n.ts           # Sistema de traducciones
│   ├── jwt.ts            # Utilidades JWT
│   ├── whatsapp.ts       # Integración WhatsApp
│   ├── useRestaurantConfig.ts # Hook de configuración
│   └── ...
├── scripts/              # Scripts SQL para Supabase
├── docs/                 # Documentación adicional
└── public/               # Assets estáticos
\`\`\`

## 🌐 Internacionalización (i18n)

El sistema soporta 5 idiomas:

- 🇪🇸 Español (ES) - Por defecto
- 🇬🇧 Inglés (EN)
- 🇩🇪 Alemán (DE)
- 🇫🇷 Francés (FR)
- 🇨🇳 Chino (ZH)

El idioma se detecta automáticamente del navegador o se puede cambiar manualmente desde el selector de idioma.

## 📦 Deployment en Vercel

### 1. Conectar Repositorio

1. Ve a [Vercel Dashboard](https://vercel.com/dashboard)
2. Click en "New Project"
3. Importa tu repositorio de Git

### 2. Configurar Variables de Entorno

Agrega todas las variables de `.env.local` en Vercel:

- Variables de Supabase
- `JWT_SECRET` (genera uno seguro)
- `NEXT_PUBLIC_JWT_SECRET` (mismo valor que JWT_SECRET)
- `NEXT_PUBLIC_REQUIRE_JWT=true`
- `TOKEN_TTL_SECONDS=3600`
- `RESTAURANT_SLUG` (nombre del restaurante: puntacana, madrid, etc.)
- `APP_URL` (URL base del proyecto)
- `NEXT_PUBLIC_WA_PHONE`
- `NEXT_PUBLIC_WA_ENABLE_DISH_INFO`
- `NEXT_PUBLIC_WA_ENABLE_ORDER_SEND`
- `ALLOWED_ORIGINS`

### 3. Deploy

\`\`\`bash
git push origin main
\`\`\`

Vercel desplegará automáticamente.

### 4. Configurar Dominio Personalizado

El proyecto está configurado en el dominio **allaiso.com**:

1. Ve a Project Settings → Domains
2. El dominio ya está configurado
3. Verifica que el DNS apunte correctamente a Vercel

## 🔧 Scripts Disponibles

\`\`\`bash
# Desarrollo
pnpm dev

# Build de producción
pnpm build

# Iniciar servidor de producción
pnpm start

# Linting
pnpm lint
\`\`\`

## 📚 Documentación Adicional

- [JWT Integration](docs/JWT_INTEGRATION.md) - Sistema de autenticación JWT
- [WhatsApp Integration](docs/WHATSAPP_INTEGRATION.md) - Integración de WhatsApp
- [User Guide](docs/USER_GUIDE.md) - Guía de usuario
- [Development Guide](docs/DEVELOPMENT.md) - Guía de desarrollo

## 🐛 Troubleshooting

### Error: "Token inválido"

- Verifica que `JWT_SECRET` y `NEXT_PUBLIC_JWT_SECRET` coincidan
- Comprueba que el token no haya expirado (TTL configurado en `TOKEN_TTL_SECONDS`)
- En desarrollo, asegúrate de que `NEXT_PUBLIC_REQUIRE_JWT=false`

### Error: "No se puede conectar a Supabase"

- Verifica las credenciales de Supabase en `.env.local`
- Comprueba que las tablas existan en la base de datos
- Revisa las políticas RLS en Supabase

### Menú no se carga

- Ejecuta los scripts SQL en orden
- Verifica que haya datos en la tabla `menu_items`
- Revisa la consola del navegador para errores
- Comprueba que la configuración del restaurante esté correcta en `/admin/config`

### WhatsApp no se abre

- Verifica que `NEXT_PUBLIC_WA_PHONE` esté configurado correctamente
- Comprueba que las funcionalidades estén activadas (`NEXT_PUBLIC_WA_ENABLE_*`)
- Revisa que el navegador permita abrir ventanas emergentes

### Notificaciones push no funcionan

- Verifica que el navegador soporte Service Workers
- Comprueba que el usuario haya dado permisos
- Revisa que `sw.js` esté en la carpeta `public/`

### Problemas de CORS

- Verifica que `ALLOWED_ORIGINS` incluya todos los dominios necesarios
- Comprueba que `APP_URL` esté configurado correctamente
- Revisa los headers de CORS en las API routes

### Supabase Realtime no funciona

**Problema:** Los cambios en el menú no se actualizan en tiempo real

**Solución:**

1. Ejecuta el script para habilitar Realtime:
   \`\`\`bash
   # En Supabase SQL Editor
   psql -f scripts/03-enable-realtime.sql
   \`\`\`

2. Verifica que Realtime esté habilitado en Supabase:
   - Ve a Settings → Database → Replication
   - Habilita Realtime para: `orders`, `menu_items`, `tables`, `announcements`

3. Verifica las políticas RLS:
   \`\`\`sql
   SELECT * FROM pg_policies 
   WHERE tablename IN ('orders', 'menu_items', 'tables', 'announcements');
   \`\`\`

Ver [docs/PUNTACANA_API.md#supabase-realtime-no-funciona](docs/PUNTACANA_API.md#supabase-realtime-no-funciona) para más detalles.

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y propietario.

## 📞 Soporte

Para soporte, contacta al equipo de desarrollo o abre un issue en el repositorio.

---

Desarrollado con ❤️ para mejorar la experiencia de pedidos en restaurantes
