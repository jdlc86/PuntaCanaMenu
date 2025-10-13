# Arquitectura del Sistema

## Visión General

Sistema de pedidos para restaurantes construido con Next.js 14, Supabase (PostgreSQL), Stripe para pagos, y Upstash Redis para procesamiento asíncrono de webhooks.

## Diagrama de Arquitectura

\`\`\`
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTE (Browser)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ React App    │  │ Service      │  │ Session      │         │
│  │ (Next.js 14) │  │ Worker       │  │ Storage      │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    VERCEL (Edge + Serverless)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Next.js App Router                                        │  │
│  │  ├── Pages (SSR/SSG)                                      │  │
│  │  ├── API Routes (Serverless Functions)                    │  │
│  │  └── Edge Functions (JWT generation/validation)           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Cron Jobs                                                 │  │
│  │  └── /api/workers/process-webhooks (every minute)        │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         │                    │                    │
         ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Supabase   │    │    Stripe    │    │   Upstash    │
│  PostgreSQL  │    │   Payments   │    │    Redis     │
│              │    │   Webhooks   │    │    Queue     │
└──────────────┘    └──────────────┘    └──────────────┘
\`\`\`

## Componentes Principales

### 1. Frontend (React + Next.js)

**Tecnologías:**
- Next.js 14 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- shadcn/ui components

**Responsabilidades:**
- Interfaz de usuario responsive
- Gestión de estado (Context API + SWR)
- Autenticación JWT (sessionStorage)
- Internacionalización (5 idiomas)
- Service Worker para notificaciones

### 2. Backend (Next.js API Routes)

**Tipos de Funciones:**

#### Serverless Functions (Node.js Runtime)
- `/api/orders` - Gestión de pedidos
- `/api/menu` - Consulta de menú
- `/api/service-request` - Solicitudes de servicio
- `/api/webhooks/stripe` - Recepción de webhooks
- `/api/workers/process-webhooks` - Procesamiento de cola

#### Edge Functions (Edge Runtime)
- `/api/puntacana/menu/token` - Generación de JWT
- `/api/puntacana/menu/validate` - Validación de JWT
- `/api/validate-token` - Validación rápida

**Ventajas Edge Runtime:**
- Latencia ultra-baja (< 50ms)
- Distribución global automática
- Ideal para JWT y CORS

### 3. Base de Datos (Supabase PostgreSQL)

**Tablas Principales:**
- `menu_items` - Catálogo de platos
- `orders` - Pedidos de clientes
- `payments` - Registros de pagos (Stripe)
- `webhook_events` - Log de webhooks procesados
- `service_requests` - Solicitudes de camarero/cuenta
- `announcements` - Anuncios en tiempo real

**Características:**
- Row Level Security (RLS)
- Realtime subscriptions
- Automatic timestamps
- JSON columns para flexibilidad

### 4. Sistema de Pagos (Stripe)

**Flujo de Pago:**

\`\`\`
1. Cliente confirma pedido
   └─> POST /api/orders (crea orden con status "pending")

2. Cliente inicia pago
   └─> POST /api/create-payment-intent
       └─> Stripe crea Payment Intent
       └─> Retorna client_secret

3. Cliente completa pago (tarjeta o PayPal)
   └─> Stripe procesa pago
   └─> Redirige a /checkout/return

4. Stripe envía webhook
   └─> POST /api/webhooks/stripe
       └─> Verifica firma
       └─> Intenta procesamiento INMEDIATO (timeout 4s)
           ├─> ✅ ÉXITO (95% de casos)
           │   └─> Actualiza payment y order directamente
           │   └─> Marca como "processed"
           │   └─> Retorna 200 OK (latencia < 1s)
           │
           └─> ❌ FALLO/TIMEOUT (5% de casos)
               └─> Encola evento en Redis (status "queued")
               └─> Retorna 200 OK (< 100ms)

5. Worker procesa eventos fallidos (cada minuto)
   └─> GET /api/workers/process-webhooks
       └─> Procesa hasta 20 eventos por ejecución
       └─> Saca evento de cola (status "processing")
       └─> Actualiza payment (status "succeeded")
       └─> Actualiza order (status "confirmed")
       └─> Marca evento como "processed"
\`\`\`

**Métodos de Pago Soportados:**
- Tarjetas de crédito/débito
- PayPal (via Stripe)
- Link (Stripe)

### 5. Cola de Mensajes (Upstash Redis)

**Arquitectura Híbrida:**

El sistema usa un enfoque híbrido que combina procesamiento inmediato con cola como respaldo:

**Procesamiento Inmediato (Primario - 95%+ de eventos):**
- Webhook procesa evento síncronamente
- Timeout: 4 segundos
- Actualiza base de datos directamente
- Latencia: < 1 segundo

**Procesamiento en Lote (Respaldo - <5% de eventos):**
- Usado cuando procesamiento inmediato falla o timeout
- Evento encolado en Redis
- Worker procesa en lotes (hasta 20 eventos/minuto)
- Latencia: 1-60 segundos

**Arquitectura de Cola:**

\`\`\`
Redis Lists:
├── stripe_webhooks           (cola principal - pending)
├── stripe_webhooks:processing (eventos en proceso)
└── stripe_webhooks:failed     (eventos fallidos)

Operaciones:
├── LPUSH - Encolar nuevo evento (solo si falla procesamiento inmediato)
├── RPOP  - Sacar evento de cola (worker)
├── LRANGE - Listar eventos
└── LREM  - Remover evento procesado
\`\`\`

**Flujo de Procesamiento Híbrido:**

\`\`\`typescript
// 1. Webhook intenta procesamiento inmediato
try {
  await Promise.race([
    processWebhookEvent(event, supabase),
    new Promise((_, reject) => 
      setTimeout(() => reject('timeout'), 4000)
    )
  ])
  // ✅ Éxito: marcar como processed
  await supabase.from('webhook_events')
    .update({ status: 'processed' })
    .eq('event_id', event.id)
} catch (error) {
  // ❌ Fallo: encolar para procesamiento posterior
  await redis.lpush('stripe_webhooks', JSON.stringify({
    eventId: 'evt_xxx',
    eventType: 'payment_intent.succeeded',
    paymentIntentId: 'pi_xxx',
    timestamp: Date.now()
  }))
}

// 2. Worker procesa eventos encolados (en lote)
let processed = 0
while (processed < 20) { // Hasta 20 eventos por ejecución
  const event = await redis.rpop('stripe_webhooks')
  if (!event) break
  
  await redis.lpush('stripe_webhooks:processing', event)
  await processWebhookEvent(event)
  await redis.lrem('stripe_webhooks:processing', 1, event)
  
  await supabase
    .from('webhook_events')
    .update({ status: 'processed' })
    .eq('event_id', eventId)
  
  processed++
}
\`\`\`

**Ventajas de la Arquitectura Híbrida:**
- Latencia ultra-baja (< 1s) para 95%+ de pagos
- Mejor experiencia de usuario (confirmación inmediata)
- Resiliencia ante fallos (cola como respaldo)
- Escala con la demanda (automático)
- Cola normalmente vacía (procesamiento eficiente)

## Flujos de Datos

### Flujo de Pedido Completo

\`\`\`
1. Usuario escanea QR
   └─> URL con JWT token
   └─> TableProvider valida token
   └─> Extrae table_id y order_type

2. Usuario navega menú
   └─> GET /api/menu
   └─> Supabase retorna menu_items disponibles
   └─> Cliente cachea con SWR

3. Usuario agrega items al carrito
   └─> Estado local (CartContext)
   └─> Persiste en sessionStorage

4. Usuario revisa pedido
   └─> Calcula subtotal, propina, total
   └─> Muestra resumen

5. Usuario confirma pedido
   └─> POST /api/orders
       ├─> Valida JWT token
       ├─> Genera order_number (R1/DD.MM.YY/XXXX)
       ├─> Inserta en tabla orders
       └─> Retorna order_id

6. Usuario selecciona método de pago
   └─> POST /api/create-payment-intent
       ├─> Crea Payment Intent en Stripe
       ├─> Metadata: { orderId, orderNumber }
       └─> Retorna client_secret

7. Usuario completa pago
   └─> Stripe Elements (tarjeta)
   └─> O redirige a PayPal
   └─> Stripe procesa pago

8. Stripe envía webhook
   └─> POST /api/webhooks/stripe
       ├─> Verifica firma HMAC
       ├─> Registra en webhook_events (queued)
       ├─> Encola en Redis
       └─> Retorna 200 OK

9. Worker procesa webhook (cada minuto)
   └─> GET /api/workers/process-webhooks
       ├─> Saca evento de Redis
       ├─> Busca orden por order_number
       ├─> Actualiza payment (succeeded)
       ├─> Actualiza order (confirmed)
       ├─> Marca webhook (processed)
       └─> Retorna stats

10. Cliente verifica estado
    └─> GET /checkout/return?orderId=xxx
        ├─> Verifica payment_intent status
        ├─> Muestra confirmación
        └─> Abre modal WhatsApp (opcional)
\`\`\`

### Flujo de Autenticación JWT

\`\`\`
1. Sistema genera QR
   └─> POST /api/puntacana/menu/token
       ├─> Genera JWT con HS256
       ├─> Payload: { table_id, order_type, iat, exp }
       ├─> Firma con JWT_SECRET
       └─> Retorna token

2. Usuario escanea QR
   └─> URL: https://allaiso.com?token=JWT_TOKEN
   └─> Browser carga app con token en URL

3. TableProvider valida token
   └─> POST /api/validate-token
       ├─> Verifica firma HMAC
       ├─> Verifica expiración
       ├─> Extrae payload
       └─> Retorna { valid: true, payload }

4. Token se guarda en sessionStorage
   └─> Persiste durante sesión
   └─> Se incluye en todas las requests

5. API valida token en cada request
   └─> extractToken(request)
   └─> validateTableToken(token)
   └─> Verifica table_id y order_type
   └─> Permite o rechaza operación
\`\`\`

## Patrones de Diseño

### 1. Context API para Estado Global

\`\`\`typescript
// TableContext - Autenticación y mesa
<TableProvider>
  {children}
</TableProvider>

// CartContext - Carrito de compras
<CartProvider>
  {children}
</CartProvider>
\`\`\`

### 2. SWR para Data Fetching

\`\`\`typescript
const { data, error, isLoading } = useSWR('/api/menu', fetcher, {
  revalidateOnFocus: false,
  dedupingInterval: 60000
})
\`\`\`

### 3. Server Components + Client Components

\`\`\`typescript
// Server Component (default)
async function MenuPage() {
  const menu = await getMenu()
  return <MenuBrowser menu={menu} />
}

// Client Component (interactive)
'use client'
function MenuBrowser({ menu }) {
  const [cart, setCart] = useState([])
  // ...
}
\`\`\`

### 4. API Route Handlers

\`\`\`typescript
export async function POST(request: Request) {
  // 1. Validar autenticación
  const token = extractToken(request)
  const validation = await validateTableToken(token)
  
  // 2. Procesar request
  const body = await request.json()
  
  // 3. Interactuar con DB
  const { data, error } = await supabase
    .from('orders')
    .insert(body)
  
  // 4. Retornar respuesta
  return NextResponse.json(data)
}
\`\`\`

## Seguridad

### 1. Autenticación JWT

- Tokens firmados con HS256
- Expiración configurable (default: 24h)
- Validación en cada request
- Secret nunca expuesto al cliente

### 2. Row Level Security (Supabase)

\`\`\`sql
-- Solo lectura de items disponibles
CREATE POLICY "Public read available items"
ON menu_items FOR SELECT
USING (is_available = true);

-- Solo inserción de pedidos propios
CREATE POLICY "Insert own orders"
ON orders FOR INSERT
WITH CHECK (table_id = current_setting('request.jwt.claims')::json->>'table_id');
\`\`\`

### 3. Webhook Verification (Stripe)

\`\`\`typescript
const sig = request.headers.get('stripe-signature')
const event = stripe.webhooks.constructEvent(
  body,
  sig,
  process.env.STRIPE_WEBHOOK_SECRET
)
\`\`\`

### 4. CORS Configuration

\`\`\`typescript
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || []
const origin = request.headers.get('origin')

if (allowedOrigins.includes(origin)) {
  headers.set('Access-Control-Allow-Origin', origin)
}
\`\`\`

## Escalabilidad

### Horizontal Scaling

- **Vercel Serverless**: Auto-scaling automático
- **Supabase**: Connection pooling + read replicas
- **Upstash Redis**: Cluster distribuido globalmente
- **Stripe**: Maneja millones de transacciones

### Performance Optimizations

- **Edge Functions**: Latencia < 50ms globalmente
- **SWR Caching**: Reduce llamadas a API
- **Image Optimization**: Next.js Image component
- **Code Splitting**: Lazy loading de componentes
- **Service Worker**: Cache de assets estáticos

### Monitoring

- **Vercel Analytics**: Performance metrics
- **Supabase Logs**: Query performance
- **Stripe Dashboard**: Payment analytics
- **Redis Stats**: Queue depth y latency

## Limitaciones Conocidas

### 1. Cron Jobs (Vercel)

- Solo funcionan en producción
- Mínimo intervalo: 1 minuto
- Timeout: 10 segundos (Hobby), 60s (Pro)

**Solución**: Endpoint manual `/api/admin/process-now` para development

### 2. Serverless Cold Starts

- Primera request puede tardar 1-2 segundos
- Afecta principalmente a API routes poco usadas

**Solución**: Keep-alive requests o upgrade a Pro plan

### 3. Redis Upstash REST API

- No soporta todos los comandos de Redis
- Algunos comandos tienen nombres diferentes
- Latencia ligeramente mayor que Redis nativo

**Solución**: Usar comandos soportados (LPUSH, RPOP, LRANGE, LREM)

### 4. Supabase Realtime

- Límite de conexiones simultáneas
- Puede tener latencia en actualizaciones

**Solución**: Polling como fallback

## Próximas Mejoras

### Fase 2: Notificaciones por Email

- Integración con Resend
- Templates de confirmación
- Notificaciones al restaurante
- Recibos de pago

### Fase 3: Dashboard de Administración

- Panel de control para restaurante
- Gestión de menú en tiempo real
- Estadísticas de ventas
- Gestión de pedidos

### Fase 4: Multi-Restaurante

- Subdominios por restaurante
- Base de datos compartida
- Configuración por tenant
- Billing separado

## Referencias

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Stripe Documentation](https://stripe.com/docs)
- [Upstash Redis Documentation](https://docs.upstash.com/redis)
- [Vercel Documentation](https://vercel.com/docs)
