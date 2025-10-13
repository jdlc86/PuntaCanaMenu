# Variables de Entorno

## Referencia Completa

### Supabase (Base de Datos)

#### `SUPABASE_URL` (Server-side)
- **Descripción**: URL de tu proyecto de Supabase
- **Formato**: `https://xxx.supabase.co`
- **Requerido**: Sí
- **Ejemplo**: `https://abcdefghijklmnop.supabase.co`
- **Uso**: Cliente de Supabase server-side

#### `NEXT_PUBLIC_SUPABASE_URL` (Client-side)
- **Descripción**: URL de tu proyecto de Supabase (expuesta al cliente)
- **Formato**: `https://xxx.supabase.co`
- **Requerido**: Sí
- **Ejemplo**: `https://abcdefghijklmnop.supabase.co`
- **Uso**: Cliente de Supabase client-side

#### `SUPABASE_ANON_KEY` (Server-side)
- **Descripción**: Clave anónima de Supabase
- **Formato**: JWT largo (eyJxxx...)
- **Requerido**: Sí
- **Ejemplo**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Uso**: Autenticación server-side con Supabase

#### `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Client-side)
- **Descripción**: Clave anónima de Supabase (expuesta al cliente)
- **Formato**: JWT largo (eyJxxx...)
- **Requerido**: Sí
- **Ejemplo**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Uso**: Autenticación client-side con Supabase

#### `SUPABASE_SERVICE_ROLE_KEY` (Server-side only)
- **Descripción**: Clave de servicio con permisos completos
- **Formato**: JWT largo (eyJxxx...)
- **Requerido**: Sí (para operaciones admin)
- **Ejemplo**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Uso**: Bypass RLS, operaciones administrativas
- **⚠️ NUNCA exponer al cliente**

---

### JWT (Autenticación de Mesas)

#### `JWT_SECRET` (Server-side only)
- **Descripción**: Secreto para firmar y verificar tokens JWT
- **Formato**: String aleatorio de 32+ caracteres
- **Requerido**: Sí (en producción)
- **Ejemplo**: `your-super-secret-key-change-in-production-32chars`
- **Generación**: `openssl rand -base64 32`
- **Uso**: Firma y verificación de tokens de mesa
- **⚠️ NUNCA usar NEXT_PUBLIC_JWT_SECRET**

#### `NEXT_PUBLIC_REQUIRE_JWT`
- **Descripción**: Activa/desactiva validación de JWT
- **Valores**: `"true"` | `"false"` | undefined
- **Por defecto**: `false` (development mode)
- **Requerido**: No
- **Uso**: 
  - `false` o undefined: Modo desarrollo (no requiere token)
  - `true`: Modo producción (requiere token válido)

#### `TOKEN_TTL_SECONDS`
- **Descripción**: Tiempo de vida del token JWT en segundos
- **Formato**: Número entero
- **Por defecto**: `86400` (24 horas)
- **Requerido**: No
- **Ejemplo**: `86400` (24h), `43200` (12h), `3600` (1h)
- **Uso**: Expiración de tokens de mesa

---

### Stripe (Pagos)

#### `STRIPE_SECRET_KEY` (Server-side only)
- **Descripción**: Clave secreta de Stripe
- **Formato**: `sk_test_xxx` (test) o `sk_live_xxx` (producción)
- **Requerido**: Sí
- **Ejemplo**: `sk_test_51Abc...`
- **Uso**: Crear Payment Intents, procesar pagos
- **⚠️ NUNCA exponer al cliente**

#### `STRIPE_PUBLISHABLE_KEY` (Server-side)
- **Descripción**: Clave pública de Stripe (server-side)
- **Formato**: `pk_test_xxx` (test) o `pk_live_xxx` (producción)
- **Requerido**: Sí
- **Ejemplo**: `pk_test_51Abc...`
- **Uso**: Inicializar Stripe en server

#### `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (Client-side)
- **Descripción**: Clave pública de Stripe (expuesta al cliente)
- **Formato**: `pk_test_xxx` (test) o `pk_live_xxx` (producción)
- **Requerido**: Sí
- **Ejemplo**: `pk_test_51Abc...`
- **Uso**: Stripe Elements, procesamiento de pagos en cliente

#### `STRIPE_WEBHOOK_SECRET` (Server-side only)
- **Descripción**: Secreto para verificar webhooks de Stripe
- **Formato**: `whsec_xxx`
- **Requerido**: Sí
- **Ejemplo**: `whsec_abc123...`
- **Obtención**: Stripe Dashboard → Webhooks → Signing secret
- **Uso**: Verificar firma de webhooks
- **⚠️ NUNCA exponer al cliente**

---

### Upstash Redis (Cola de Mensajes)

#### `KV_REST_API_URL`
- **Descripción**: URL de la API REST de Upstash Redis
- **Formato**: `https://xxx.upstash.io`
- **Requerido**: Sí (para cola de webhooks)
- **Ejemplo**: `https://desired-unicorn-21278.upstash.io`
- **Uso**: Cliente de Redis para cola de webhooks

#### `KV_REST_API_TOKEN`
- **Descripción**: Token de autenticación para Upstash Redis
- **Formato**: String largo
- **Requerido**: Sí (para cola de webhooks)
- **Ejemplo**: `AXxxYYYzzz...`
- **Uso**: Autenticación con Upstash Redis
- **⚠️ NUNCA exponer al cliente**

#### `KV_REST_API_READ_ONLY_TOKEN`
- **Descripción**: Token de solo lectura para Upstash Redis
- **Formato**: String largo
- **Requerido**: No
- **Uso**: Operaciones de solo lectura (stats, monitoring)

---

### WhatsApp (Integración)

#### `NEXT_PUBLIC_WA_PHONE`
- **Descripción**: Número de teléfono del restaurante para WhatsApp
- **Formato**: Sin `+` ni espacios (ej: `34600000000`)
- **Por defecto**: `34600000000`
- **Requerido**: Sí (si se usa WhatsApp)
- **Ejemplo**: `34612345678` (España), `1234567890` (USA)
- **Uso**: Generar URLs de WhatsApp

#### `NEXT_PUBLIC_WA_ENABLE_DISH_INFO`
- **Descripción**: Activa/desactiva botón de información (ℹ️) en platos
- **Valores**: `"true"` | `"false"`
- **Por defecto**: `"true"`
- **Requerido**: No
- **Uso**: Mostrar/ocultar botón de consulta por WhatsApp

#### `NEXT_PUBLIC_WA_ENABLE_ORDER_SEND`
- **Descripción**: Activa/desactiva envío de pedidos por WhatsApp
- **Valores**: `"true"` | `"false"`
- **Por defecto**: `"true"`
- **Requerido**: No
- **Uso**: Permitir/bloquear envío de pedidos por WhatsApp

---

### Aplicación (General)

#### `APP_URL`
- **Descripción**: URL completa de la aplicación
- **Formato**: `https://domain.com`
- **Requerido**: Sí
- **Ejemplo**: `https://allaiso.com`
- **Uso**: Generar URLs de redirect, QR codes

#### `ALLOWED_ORIGINS`
- **Descripción**: Lista de orígenes permitidos para CORS
- **Formato**: CSV (separado por comas)
- **Requerido**: No
- **Ejemplo**: `https://app1.com,https://app2.com`
- **Uso**: Validación CORS en Edge Functions

#### `NEXT_PUBLIC_REQUIRE_PAYMENT_R`
- **Descripción**: Requiere pago para órdenes de restaurante (tipo R)
- **Valores**: `"true"` | `"false"`
- **Por defecto**: `"true"`
- **Requerido**: No
- **Uso**: Determinar si órdenes tipo R requieren pago

---

## Configuración por Ambiente

### Development (.env.local)

\`\`\`env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJxxx...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

# JWT (opcional en dev)
JWT_SECRET=dev-secret-key-not-for-production
NEXT_PUBLIC_REQUIRE_JWT=false

# Stripe (test keys)
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Upstash Redis
KV_REST_API_URL=https://xxx.upstash.io
KV_REST_API_TOKEN=xxx

# WhatsApp
NEXT_PUBLIC_WA_PHONE=34600000000
NEXT_PUBLIC_WA_ENABLE_DISH_INFO=true
NEXT_PUBLIC_WA_ENABLE_ORDER_SEND=true

# App
APP_URL=http://localhost:3000
TOKEN_TTL_SECONDS=86400
\`\`\`

### Production (Vercel)

\`\`\`env
# Supabase (same as dev)
SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJxxx...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

# JWT (REQUIRED in production)
JWT_SECRET=<strong-random-secret-32-chars>
NEXT_PUBLIC_REQUIRE_JWT=true

# Stripe (live keys)
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Upstash Redis (same as dev)
KV_REST_API_URL=https://xxx.upstash.io
KV_REST_API_TOKEN=xxx

# WhatsApp (production number)
NEXT_PUBLIC_WA_PHONE=34612345678
NEXT_PUBLIC_WA_ENABLE_DISH_INFO=true
NEXT_PUBLIC_WA_ENABLE_ORDER_SEND=true

# App (production URL)
APP_URL=https://allaiso.com
TOKEN_TTL_SECONDS=86400
ALLOWED_ORIGINS=https://admin.allaiso.com,https://dashboard.allaiso.com
\`\`\`

---

## Seguridad

### ⚠️ NUNCA Exponer al Cliente

Estas variables NUNCA deben tener el prefijo `NEXT_PUBLIC_`:

- `JWT_SECRET`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `KV_REST_API_TOKEN`

### ✅ Seguras para Exponer

Estas variables pueden tener el prefijo `NEXT_PUBLIC_`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_WA_PHONE`
- `NEXT_PUBLIC_REQUIRE_JWT`
- `NEXT_PUBLIC_WA_ENABLE_*`

### Rotación de Secretos

Rotar periódicamente:
- `JWT_SECRET` (cada 6 meses)
- `STRIPE_WEBHOOK_SECRET` (si se compromete)
- `SUPABASE_SERVICE_ROLE_KEY` (si se compromete)

---

## Verificación

### Script de Verificación

\`\`\`bash
#!/bin/bash

echo "Verificando variables de entorno..."

# Required variables
required_vars=(
  "SUPABASE_URL"
  "NEXT_PUBLIC_SUPABASE_URL"
  "SUPABASE_ANON_KEY"
  "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  "STRIPE_SECRET_KEY"
  "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"
  "STRIPE_WEBHOOK_SECRET"
  "KV_REST_API_URL"
  "KV_REST_API_TOKEN"
)

for var in "${required_vars[@]}"; do
  if [ -z "${!var}" ]; then
    echo "❌ $var no está configurada"
  else
    echo "✅ $var está configurada"
  fi
done

# Production-only check
if [ "$VERCEL_ENV" = "production" ]; then
  if [ -z "$JWT_SECRET" ]; then
    echo "❌ JWT_SECRET es requerida en producción"
  fi
  if [ "$NEXT_PUBLIC_REQUIRE_JWT" != "true" ]; then
    echo "⚠️  NEXT_PUBLIC_REQUIRE_JWT debería ser 'true' en producción"
  fi
fi
\`\`\`

---

## Troubleshooting

### Error: "Missing environment variable"

**Causa**: Variable no configurada en Vercel

**Solución**:
1. Ir a Vercel Dashboard → Project → Settings → Environment Variables
2. Agregar la variable faltante
3. Redeploy el proyecto

### Error: "Invalid JWT secret"

**Causa**: `JWT_SECRET` no coincide entre generación y validación

**Solución**:
1. Verificar que `JWT_SECRET` sea la misma en todos los environments
2. Regenerar tokens con el secret correcto

### Error: "Stripe webhook signature verification failed"

**Causa**: `STRIPE_WEBHOOK_SECRET` incorrecto

**Solución**:
1. Ir a Stripe Dashboard → Webhooks
2. Copiar el "Signing secret"
3. Actualizar `STRIPE_WEBHOOK_SECRET` en Vercel
4. Redeploy

---

## Referencias

- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Supabase Environment Variables](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Stripe API Keys](https://stripe.com/docs/keys)
