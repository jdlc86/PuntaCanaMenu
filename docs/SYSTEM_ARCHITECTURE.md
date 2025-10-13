# Arquitectura del Sistema - Flujo Completo

## Tabla de Contenidos

1. [Visión General](#visión-general)
2. [Flujo Completo: QR → Pedido → Pago → WhatsApp](#flujo-completo)
3. [Componentes Edge Runtime](#componentes-edge-runtime)
4. [Sistema de Autenticación JWT](#sistema-de-autenticación-jwt)
5. [Sistema de Pagos con Stripe](#sistema-de-pagos-con-stripe)
6. [Sistema de Cola con Redis](#sistema-de-cola-con-redis)
7. [Worker de Procesamiento](#worker-de-procesamiento)
8. [Integración WhatsApp](#integración-whatsapp)
9. [Diagramas de Secuencia](#diagramas-de-secuencia)
10. [Manejo de Errores](#manejo-de-errores)

---

## Visión General

### Arquitectura Multi-Tenant por Subdominio

Cada restaurante es un **proyecto separado en Vercel** con su propio dominio:
- **Punta Cana**: `https://puntacana.allaiso.com`
- **Madrid**: `https://madrid.allaiso.com`
- **Barcelona**: `https://barcelona.allaiso.com`

**Ventajas:**
- ✅ Aislamiento completo entre restaurantes
- ✅ Configuración independiente por proyecto
- ✅ Escalabilidad horizontal
- ✅ Dominios profesionales y memorables
- ✅ Código reutilizable (solo cambia `APP_URL`)

### Stack Tecnológico

**Frontend:**
- Next.js 14+ (App Router)
- React 18+ (Server Components + Client Components)
- TypeScript
- Tailwind CSS v4
- shadcn/ui components

**Backend:**
- Vercel Edge Runtime (autenticación, validación)
- Next.js API Routes (Node.js runtime para lógica compleja)
- Supabase (PostgreSQL database)
- Stripe (pagos)
- Upstash Redis (cola de mensajes)

**Integraciones:**
- WhatsApp Business API
- Stripe Webhooks
- Vercel Cron Jobs

---

## Flujo Completo

### 1. Escaneo del QR Code

\`\`\`
┌─────────────────────────────────────────────────────────────────┐
│ QR CODE IMPRESO (Permanente, nunca expira)                      │
│                                                                  │
│ URL: https://puntacana.allaiso.com/menu/r?qrID=abc123...       │
│                                                                  │
│ Contenido:                                                       │
│   - qrID: Identificador único de 128 bits (32 chars hex)       │
│   - Generado con crypto.randomBytes(16).toString('hex')        │
│   - Guardado en BD: tables.qr_id                                │
└─────────────────────────────────────────────────────────────────┘
\`\`\`

**Características del QR:**
- **Permanente**: Nunca expira, puede imprimirse y usarse indefinidamente
- **Seguro**: qrID de 128 bits previene QRs falsos
- **Simple**: URL visible y legible (no codificada)
- **Fuente de verdad**: La base de datos contiene la información real

### 2. Edge Runtime - Validación y Generación de Token

**Archivo:** `app/menu/r/route.tsx`  
**Runtime:** Vercel Edge (ejecuta globalmente cerca del usuario)

\`\`\`typescript
// Flujo de ejecución en Edge Runtime
export const runtime = 'edge'

export async function GET(request: NextRequest) {
  // 1. Extraer qrID del URL
  const qrID = searchParams.get("qrID")
  
  // 2. Validar que existe qrID
  if (!qrID) {
    return errorPage("QR inválido")
  }
  
  // 3. Consultar base de datos (Supabase)
  const { data: table } = await supabase
    .from("tables")
    .select("table_number, status")
    .eq("qr_id", qrID)
    .single()
  
  // 4. Validar mesa existe
  if (!table) {
    return errorPage("Mesa no encontrada")
  }
  
  // 5. Validar mesa disponible
  if (table.status !== "available") {
    return errorPage("Mesa no disponible")
  }
  
  // 6. Determinar order_type del table_number
  const orderType = getOrderTypeFromTableNumber(table.table_number)
  // "Mesa: ONLINE" → "O"
  // "Mesa: CAMARERO" → "C"
  // Cualquier otro → "R"
  
  // 7. Generar token JWT fresco (Web Crypto API)
  const { token } = await signTableToken(
    { JWT_SECRET, TOKEN_TTL_SECONDS },
    table.table_number,
    orderType,
    ttlSeconds
  )
  
  // 8. Redirigir con token
  return NextResponse.redirect(
    `${APP_URL}/?token=${token}`,
    302
  )
}
\`\`\`

**Ventajas del Edge Runtime:**
- ⚡ Latencia ultra-baja (ejecuta cerca del usuario)
- 🌍 Disponibilidad global
- 🔒 Seguridad (JWT_SECRET nunca se expone)
- 📊 Fuente de verdad en BD (no en el QR)

### 3. Cliente Web - Extracción y Validación del Token

**Archivo:** `lib/table-context.tsx`  
**Componente:** `TableProvider` (React Context)

\`\`\`typescript
// Flujo de inicialización del cliente
useEffect(() => {
  // 1. Extraer token del URL
  const urlParams = new URLSearchParams(window.location.search)
  const tokenParam = urlParams.get("token")
  
  // 2. Verificar si JWT es requerido
  const requireJWT = process.env.NEXT_PUBLIC_REQUIRE_JWT === "true"
  
  if (tokenParam) {
    // 3. Validar token con API
    validateToken(tokenParam)
  } else if (requireJWT) {
    // 4. Intentar restaurar de sessionStorage
    const storedToken = sessionStorage.getItem("table_token")
    if (storedToken) {
      validateToken(storedToken)
    } else {
      // Error: No token en producción
      setError("Sesión expirada")
    }
  } else {
    // Modo desarrollo: usar parámetros URL
    const table = urlParams.get("mesa") || "1"
    const type = urlParams.get("type") || "R"
    setTableNumber(table)
    setOrderType(type)
    setIsValidated(true)
  }
}, [])
\`\`\`

### 4. API Validation - Verificación JWT

**Archivo:** `app/api/validate-token/route.ts`  
**Runtime:** Node.js (API Route)

\`\`\`typescript
export async function POST(request: Request) {
  const { token } = await request.json()
  
  // 1. Verificar formato (3 partes: header.payload.signature)
  const parts = token.split(".")
  if (parts.length !== 3) {
    return error("Formato inválido")
  }
  
  // 2. Decodificar payload
  const payload = decodeJWT(token)
  
  // 3. Verificar firma HMAC-SHA256
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    signature,
    data
  )
  
  if (!valid) {
    return error("Firma inválida")
  }
  
  // 4. Validar expiración
  const now = Math.floor(Date.now() / 1000)
  if (payload.exp < now) {
    return error("Token expirado")
  }
  
  // 5. Validar iat (no en el futuro)
  if (payload.iat > now + 60) {
    return error("Token emitido en el futuro")
  }
  
  // 6. Retornar payload validado
  return json({ valid: true, payload })
}
\`\`\`

### 5. Navegación por el Menú

**Archivo:** `components/menu-browser.tsx`  
**Tipo:** Client Component

\`\`\`typescript
// Usuario navega por categorías y platos
// Agrega items al carrito con personalizaciones
// Carrito se guarda en React Context + sessionStorage
\`\`\`

### 6. Creación de Orden

**Archivo:** `app/api/orders/route.ts`  
**Flujo:**

\`\`\`typescript
export async function POST(request: Request) {
  // 1. Validar token JWT (opcional en dev)
  const validation = await validateTableToken(token)
  
  // 2. Generar order_number único
  const orderNumber = generateOrderNumber(orderType)
  // Formato: R1/08.10.25/H7S8 (R=Restaurant, O=Online, C=Camarero)
  
  // 3. Determinar si requiere pago
  const requiresPayment = 
    process.env.NEXT_PUBLIC_REQUIRE_PAYMENT_R === "true" && orderType === "R"
  
  // 4. Insertar orden en BD
  const { data: order } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      table_number: tableNumber,
      order_type: orderType,
      items: orderItems,
      total_amount: totalAmount,
      status: "pending",
      requires_payment: requiresPayment,
      payment_status: requiresPayment ? "pending" : null
    })
    .select()
    .single()
  
  // 5. Retornar orden creada
  return json({ 
    success: true, 
    order,
    requiresPayment 
  })
}
\`\`\`

### 7. Proceso de Pago con Stripe

#### 7.1. Creación del Payment Intent

**Archivo:** `app/api/create-payment-intent/route.tsx`

\`\`\`typescript
export async function POST(request: Request) {
  // 1. Validar token JWT
  const validation = await validateTableToken(token)
  
  // 2. Obtener orden de la BD
  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single()
  
  // 3. Crear Payment Intent en Stripe
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.total_amount * 100), // Centavos
    currency: "eur",
    automatic_payment_methods: { enabled: true },
    metadata: {
      order_id: order.id.toString(),
      order_number: order.order_number,
      table_number: order.table_number,
      order_type: order.order_type
    }
  })
  
  // 4. Retornar client_secret
  return json({ 
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id
  })
}
\`\`\`

#### 7.2. Actualizar Orden con Payment Intent ID

**Archivo:** `app/api/orders/update-payment-intent/route.ts`

\`\`\`typescript
export async function POST(request: Request) {
  // 1. Validar token JWT (con soporte para dev mode)
  const requireJWT = process.env.NEXT_PUBLIC_REQUIRE_JWT === "true"
  
  if (requireJWT) {
    const validation = await validateTableToken(token)
    if (!validation.valid) {
      return error("Token inválido")
    }
  }
  
  // 2. Actualizar orden con payment_intent_id
  await supabase
    .from("orders")
    .update({ 
      stripe_payment_intent_id: paymentIntentId 
    })
    .eq("id", orderId)
  
  return json({ success: true })
}
\`\`\`

#### 7.3. Formulario de Pago (Stripe Elements)

**Archivo:** `components/payment-form.tsx`

\`\`\`typescript
// Cliente muestra Stripe Payment Element
// Soporta múltiples métodos: tarjeta, PayPal, Link, etc.
// Al confirmar pago:
//   - Stripe procesa el pago
//   - Redirige a /checkout/return?payment_intent=...&orderId=...
\`\`\`

#### 7.4. Página de Retorno

**Archivo:** `app/checkout/return/page.tsx`

\`\`\`typescript
export default function ReturnPage() {
  useEffect(() => {
    // 1. Extraer parámetros del URL
    const paymentIntentId = searchParams.get("payment_intent")
    const orderId = searchParams.get("orderId")
    
    // 2. Verificar status del Payment Intent
    const { paymentIntent } = await stripe.paymentIntents.retrieve(
      paymentIntentId
    )
    
    if (paymentIntent.status === "succeeded") {
      // 3. Actualizar status local
      await fetch("/api/payments/update-status", {
        method: "POST",
        body: JSON.stringify({
          orderId,
          status: "succeeded"
        })
      })
      
      // 4. Mostrar modal de WhatsApp
      setShowWhatsAppModal(true)
    }
  }, [])
}
\`\`\`

### 8. Sistema de Webhooks con Cola de Redis

#### 8.1. Webhook de Stripe

**Archivo:** `app/api/webhooks/stripe/route.ts`  
**Runtime:** Node.js  
**Configuración:** `dynamic = 'force-dynamic'`

\`\`\`typescript
export async function POST(request: Request) {
  // 1. Verificar firma de Stripe
  const signature = request.headers.get("stripe-signature")
  const event = stripe.webhooks.constructEvent(
    body,
    signature,
    STRIPE_WEBHOOK_SECRET
  )
  
  // 2. Filtrar eventos relevantes
  if (!["payment_intent.succeeded", "payment_intent.payment_failed"]
      .includes(event.type)) {
    return json({ received: true })
  }
  
  // 3. Registrar evento en BD (idempotencia)
  const { data: existingEvent } = await supabase
    .from("webhook_events")
    .select("id")
    .eq("event_id", event.id)
    .single()
  
  if (existingEvent) {
    return json({ received: true, message: "Already processed" })
  }
  
  // 4. Insertar evento en BD
  await supabase
    .from("webhook_events")
    .insert({
      event_id: event.id,
      event_type: event.type,
      payment_intent_id: paymentIntent.id,
      status: "queued"
    })
  
  // 5. Encolar evento en Redis
  await enqueueWebhook({
    eventId: event.id,
    eventType: event.type,
    paymentIntentId: paymentIntent.id,
    timestamp: Date.now()
  })
  
  // 6. Retornar 200 OK inmediatamente a Stripe
  return json({ received: true })
}
\`\`\`

**Ventajas de la Cola:**
- ✅ Respuesta rápida a Stripe (< 5s)
- ✅ Procesamiento asíncrono
- ✅ Reintentos automáticos
- ✅ Idempotencia garantizada
- ✅ Monitoreo de eventos

#### 8.2. Cola de Redis (Upstash)

**Archivo:** `lib/redis-queue.ts`

\`\`\`typescript
// Estructura de la cola
const QUEUE_KEY = "webhooks:pending"
const PROCESSING_KEY = "webhooks:processing"

// Encolar evento
export async function enqueueWebhook(item: WebhookQueueItem) {
  const redis = getRedisClient()
  
  // Agregar a la cola (lista de Redis)
  await redis.lpush(QUEUE_KEY, JSON.stringify(item))
  
  console.log("[v0] Queue: Event enqueued:", item.eventId)
}

// Desencolar evento (atómico)
export async function dequeueWebhook() {
  const redis = getRedisClient()
  
  // 1. Sacar de la cola pendiente
  const result = await redis.rpop(QUEUE_KEY)
  
  if (!result) {
    return null // Cola vacía
  }
  
  // 2. Mover a cola de procesamiento
  await redis.lpush(PROCESSING_KEY, result)
  
  // 3. Parsear y retornar
  const item = typeof result === "string" 
    ? JSON.parse(result) 
    : result
  
  return item
}

// Marcar como procesado
export async function markWebhookProcessed(eventId: string) {
  const redis = getRedisClient()
  
  // 1. Obtener todos los items en procesamiento
  const items = await redis.lrange(PROCESSING_KEY, 0, -1)
  
  // 2. Encontrar el item
  for (let i = 0; i < items.length; i++) {
    const item = typeof items[i] === "string"
      ? JSON.parse(items[i])
      : items[i]
    
    if (item.eventId === eventId) {
      // 3. Remover de la cola de procesamiento
      await redis.lrem(PROCESSING_KEY, 1, items[i])
      break
    }
  }
  
  // 4. Actualizar status en BD
  await supabase
    .from("webhook_events")
    .update({ status: "processed" })
    .eq("event_id", eventId)
}
\`\`\`

### 9. Worker de Procesamiento

#### 9.1. Cron Job de Vercel

**Archivo:** `vercel.json`

\`\`\`json
{
  "crons": [
    {
      "path": "/api/workers/process-webhooks",
      "schedule": "* * * * *"
    }
  ]
}
\`\`\`

**Nota:** Los cron jobs de Vercel **solo funcionan en producción**, no en preview/development.

#### 9.2. Worker Endpoint

**Archivo:** `app/api/workers/process-webhooks/route.ts`  
**Runtime:** Node.js  
**Configuración:** `dynamic = 'force-dynamic'`

\`\`\`typescript
export async function GET(request: Request) {
  console.log("[v0] Worker: ===== WEBHOOK WORKER STARTED (GET) =====")
  
  // 1. Obtener estadísticas de la cola
  const stats = await getQueueStats()
  console.log("[v0] Worker: Queue stats:", stats)
  
  if (stats.pending === 0) {
    return json({ 
      message: "No events in queue",
      stats 
    })
  }
  
  // 2. Procesar eventos (máximo 10 por ejecución)
  const maxEvents = 10
  let processed = 0
  let failed = 0
  
  for (let i = 0; i < maxEvents; i++) {
    // 3. Desencolar evento
    const queueItem = await dequeueWebhook()
    
    if (!queueItem) {
      break // Cola vacía
    }
    
    console.log("[v0] Worker: Processing event:", queueItem.eventId)
    
    try {
      // 4. Actualizar status a "processing" en BD
      await supabase
        .from("webhook_events")
        .update({ status: "processing" })
        .eq("event_id", queueItem.eventId)
      
      // 5. Obtener Payment Intent de Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(
        queueItem.paymentIntentId,
        { expand: ["latest_charge.payment_method_details"] }
      )
      
      // 6. Detectar método de pago real
      let paymentMethod = "card"
      
      if (paymentIntent.payment_method) {
        // Expandir payment_method para obtener el tipo
        const pm = await stripe.paymentMethods.retrieve(
          paymentIntent.payment_method as string
        )
        paymentMethod = pm.type
      } else if (paymentIntent.latest_charge) {
        const charge = paymentIntent.latest_charge as Stripe.Charge
        if (charge.payment_method_details) {
          paymentMethod = charge.payment_method_details.type
        }
      }
      
      // 7. Buscar orden por order_number (metadata)
      const orderNumber = paymentIntent.metadata.order_number
      
      const { data: order } = await supabase
        .from("orders")
        .select("id")
        .eq("order_number", orderNumber)
        .single()
      
      if (!order) {
        throw new Error(`Order not found: ${orderNumber}`)
      }
      
      // 8. Actualizar/crear registro de pago
      await supabase
        .from("payments")
        .upsert({
          order_id: order.id,
          stripe_payment_intent_id: paymentIntent.id,
          amount: paymentIntent.amount / 100,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          payment_method: paymentMethod,
          error_message: paymentIntent.last_payment_error?.message
        })
      
      // 9. Actualizar orden
      await supabase
        .from("orders")
        .update({
          payment_status: paymentIntent.status,
          status: paymentIntent.status === "succeeded" 
            ? "confirmed" 
            : "payment_failed"
        })
        .eq("id", order.id)
      
      // 10. Marcar evento como procesado
      await markWebhookProcessed(queueItem.eventId)
      
      processed++
      console.log("[v0] Worker: ✅ Event processed successfully")
      
    } catch (error) {
      // 11. Marcar evento como fallido
      await markWebhookFailed(
        queueItem.eventId,
        error instanceof Error ? error.message : "Unknown error"
      )
      
      failed++
      console.error("[v0] Worker: ❌ Event processing failed:", error)
    }
  }
  
  // 12. Retornar resumen
  return json({
    message: "Worker completed",
    processed,
    failed,
    stats: await getQueueStats()
  })
}
\`\`\`

### 10. Integración WhatsApp

**Archivo:** `components/whatsapp-modal.tsx`

\`\`\`typescript
// Modal que se muestra después de pago exitoso
// Permite enviar el pedido por WhatsApp

function WhatsAppModal({ order, onClose }) {
  const handleSendWhatsApp = () => {
    // 1. Construir mensaje
    const message = `
🍽️ *Nuevo Pedido - ${order.order_number}*

📍 Mesa: ${order.table_number}
💰 Total: ${formatMoney(order.total_amount)}

*Platos:*
${order.items.map(item => 
  `• ${item.quantity}x ${item.name} - ${formatMoney(item.price)}`
).join('\n')}

✅ Pago confirmado
    `.trim()
    
    // 2. Codificar mensaje
    const encoded = encodeURIComponent(message)
    
    // 3. Construir URL de WhatsApp
    const phone = process.env.NEXT_PUBLIC_WA_PHONE
    const url = `https://wa.me/${phone}?text=${encoded}`
    
    // 4. Abrir WhatsApp
    window.open(url, '_blank')
  }
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>¡Pedido Confirmado!</DialogTitle>
        </DialogHeader>
        
        <p>Tu pago ha sido procesado exitosamente.</p>
        
        <Button onClick={handleSendWhatsApp}>
          Enviar por WhatsApp
        </Button>
      </DialogContent>
    </Dialog>
  )
}
\`\`\`

---

## Diagramas de Secuencia

### Flujo Completo: QR → Pedido → Pago → WhatsApp

\`\`\`
Cliente          Edge Runtime      API Routes       Supabase      Stripe       Redis        Worker
  |                   |                |               |            |            |             |
  |-- Escanea QR --|                |               |            |            |             |
  |                   |                |               |            |            |             |
  |                   |-- Query BD -|------------|            |            |             |
  |                   |<-- Mesa info --|<--------------|            |            |             |
  |                   |                |               |            |            |             |
  |                   |-- Gen JWT --|               |            |            |             |
  |<-- Redirect ------| (Web Crypto)   |               |            |            |             |
  | /?token=...       |                |               |            |            |             |
  |                   |                |               |            |            |             |
  |-- Validate ----|-------------|               |            |            |             |
  |<-- Valid ----------|<---------------|               |            |            |             |
  |                   |                |               |            |            |             |
  |-- Ver Menú ----|                |               |            |            |             |
  |<-- Platos --------|                |               |            |            |             |
  |                   |                |               |            |            |             |
  |-- Crear Orden -|-------------|-- Insert --|            |            |             |
  |<-- Order ID ------|<---------------|<--------------|            |            |             |
  |                   |                |               |            |            |             |
  |-- Create PI ---|-------------|-- Create PI ->|---------|            |             |
  |<-- Client Secret -|<---------------|<--------------|<-----------|            |             |
  |                   |                |               |            |            |             |
  |-- Confirm Pay -|                |               |---------|            |             |
  |                   |                |               |            |            |             |
  |                   |                |               |<-- Webhook-|            |             |
  |                   |                |<-- Webhook ---|            |            |             |
  |                   |                |               |            |            |             |
  |                   |                |-- Insert BD ->|            |            |             |
  |                   |                |-- Enqueue -|---------|            |             |
  |                   |                |<-- 200 OK ----|            |            |             |
  |                   |                |               |            |            |             |
  |                   |                |               |            |            |<-- Cron ----|
  |                   |                |               |            |            |             |
  |                   |                |               |            |            |-- Dequeue ->|
  |                   |                |               |            |            |             |
  |                   |                |               |            |<-- Get PI -|             |
  |                   |                |               |<-- Update -|            |             |
  |                   |                |               |            |            |<-- Mark OK -|
  |                   |                |               |            |            |             |
  |<-- Redirect ------|                |               |            |            |             |
  | /checkout/return  |                |               |            |            |             |
  |                   |                |               |            |            |             |
  |-- Show WhatsApp ->|                |               |            |            |             |
  |                   |                |               |            |            |             |
\`\`\`

---

## Manejo de Errores

### 1. QR Inválido o Mesa No Encontrada

\`\`\`typescript
// Edge Runtime retorna página HTML de error
return new NextResponse(
  generateErrorPage(
    "Mesa no encontrada",
    "El código QR no corresponde a ninguna mesa activa"
  ),
  { status: 404, headers: { "content-type": "text/html" } }
)
\`\`\`

### 2. Token JWT Expirado

\`\`\`typescript
// Cliente muestra error y pide reescanear QR
if (payload.exp < now) {
  setError("Sesión expirada. Por favor, escanea el QR nuevamente.")
  setIsValidated(false)
}
\`\`\`

### 3. Pago Fallido

\`\`\`typescript
// Worker actualiza orden y payment
await supabase
  .from("orders")
  .update({
    payment_status: "failed",
    status: "payment_failed"
  })
  .eq("id", order.id)

await supabase
  .from("payments")
  .update({
    status: "failed",
    error_message: paymentIntent.last_payment_error?.message
  })
  .eq("order_id", order.id)
\`\`\`

### 4. Webhook Falla al Procesar

\`\`\`typescript
// Worker marca evento como fallido en BD y Redis
await markWebhookFailed(eventId, error.message)

// Actualiza webhook_events
await supabase
  .from("webhook_events")
  .update({
    status: "failed",
    error_message: error.message
  })
  .eq("event_id", eventId)
\`\`\`

### 5. Cola de Redis No Disponible

\`\`\`typescript
// Webhook valida Redis antes de encolar
if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
  console.error("[v0] Redis not configured")
  // Procesar síncronamente como fallback
  await processWebhookSync(event)
}
\`\`\`

---

## Variables de Entorno Críticas

Ver [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) para referencia completa.

**Mínimas requeridas:**

\`\`\`bash
# JWT (Edge Runtime)
JWT_SECRET=tu-secreto-super-seguro-2024
APP_URL=https://puntacana.allaiso.com
TOKEN_TTL_SECONDS=86400

# Supabase
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Upstash Redis
KV_REST_API_URL=https://tu-redis.upstash.io
KV_REST_API_TOKEN=tu-token-redis

# WhatsApp
NEXT_PUBLIC_WA_PHONE=1234567890

# Control
NEXT_PUBLIC_REQUIRE_JWT=true
NEXT_PUBLIC_REQUIRE_PAYMENT_R=true
\`\`\`

---

## Monitoreo y Debugging

### Logs del Worker

\`\`\`bash
# Ver logs del worker en Vercel
vercel logs --follow

# Buscar logs específicos
vercel logs | grep "Worker:"
\`\`\`

### Estadísticas de la Cola

\`\`\`bash
# Endpoint manual
curl https://puntacana.allaiso.com/api/admin/queue-stats

# Respuesta
{
  "pending": 5,
  "processing": 2,
  "total": 7
}
\`\`\`

### Procesar Cola Manualmente

\`\`\`bash
# Endpoint manual (útil en development)
curl https://puntacana.allaiso.com/api/admin/process-now

# Respuesta
{
  "message": "Worker completed",
  "processed": 5,
  "failed": 0,
  "stats": { "pending": 0, "processing": 0 }
}
\`\`\`

---

## Seguridad

### 1. JWT Secret

- ✅ Nunca usar `NEXT_PUBLIC_JWT_SECRET`
- ✅ Generar con `openssl rand -base64 32`
- ✅ Rotar periódicamente
- ✅ Diferente por ambiente (dev/prod)

### 2. Stripe Webhook Secret

- ✅ Verificar firma en cada webhook
- ✅ Usar `stripe.webhooks.constructEvent()`
- ✅ Rechazar webhooks sin firma válida

### 3. Idempotencia

- ✅ Verificar `event_id` antes de procesar
- ✅ Usar transacciones en BD cuando sea posible
- ✅ Marcar eventos como procesados

### 4. CORS

- ✅ Configurar `ALLOWED_ORIGINS` en producción
- ✅ Validar origen en endpoints públicos
- ✅ Usar headers CORS apropiados

---

## Escalabilidad

### Horizontal

- ✅ Cada restaurante = proyecto separado
- ✅ Edge Runtime escala automáticamente
- ✅ Vercel Functions escalan bajo demanda
- ✅ Supabase maneja conexiones pooling

### Vertical

- ✅ Redis como cola distribuida
- ✅ Worker procesa múltiples eventos por ejecución
- ✅ Cron job ejecuta cada minuto
- ✅ Procesamiento asíncrono de webhooks

### Límites

- **Vercel Functions**: 10s timeout (hobby), 60s (pro)
- **Edge Runtime**: 30s timeout
- **Cron Jobs**: Máximo 1 ejecución por minuto
- **Redis**: Límites según plan de Upstash

---

## Próximos Pasos

1. **Monitoreo Avanzado**
   - Integrar Sentry para errores
   - Dashboards de métricas (Vercel Analytics)
   - Alertas de cola llena

2. **Optimizaciones**
   - Caché de menú en Edge
   - Prefetch de platos destacados
   - Lazy loading de imágenes

3. **Nuevas Funcionalidades**
   - Notificaciones push
   - Historial de pedidos
   - Programa de fidelidad

---

**Última actualización:** 2025-01-08  
**Versión del documento:** 1.0  
**Autor:** Sistema de Documentación Automática
