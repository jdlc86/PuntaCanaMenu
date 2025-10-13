# Guía de Solución de Problemas

## Problemas Comunes y Soluciones

### 1. Webhooks de Stripe No Se Procesan

#### Síntoma
- Eventos en `webhook_events` con status "queued" que nunca cambian a "processed"
- Pagos exitosos pero órdenes siguen en status "pending"

#### Causas Comunes

**A. Worker no se ejecuta (Cron Job)**

El cron job de Vercel solo funciona en producción, no en preview/development.

**Solución:**
\`\`\`bash
# En development, usar endpoint manual
curl https://your-domain.vercel.app/api/admin/process-now

# O visitar en el navegador
https://your-domain.vercel.app/api/admin/process-now
\`\`\`

**B. Variables de entorno de Redis faltantes**

El worker necesita acceso a Upstash Redis.

**Solución:**
\`\`\`bash
# Verificar en Vercel Dashboard → Settings → Environment Variables
KV_REST_API_URL=https://xxx.upstash.io
KV_REST_API_TOKEN=xxx
\`\`\`

**C. Error "rpoplpush is not a function"**

El cliente de Upstash REST API no soporta `rpoplpush`.

**Solución:** Ya corregido en v29+. Usa `rpop` + `lpush`.

**D. Error "is not valid JSON"**

El cliente de Upstash auto-deserializa JSON, causando error al hacer `JSON.parse()`.

**Solución:** Ya corregido en v29+. Verifica tipo antes de parsear.

#### Verificación

\`\`\`bash
# 1. Verificar stats de la cola
curl https://your-domain.vercel.app/api/admin/queue-stats

# 2. Verificar logs del worker en Vercel Dashboard
# Buscar: "[v0] Worker:"

# 3. Verificar tabla webhook_events
SELECT event_id, event_type, status, processed_at
FROM webhook_events
ORDER BY processed_at DESC
LIMIT 10;
\`\`\`

---

### 2. Payment Method Incorrecto (PayPal vs Card)

#### Síntoma
- Pagos con PayPal se registran como "card" en la tabla `payments`
- Especialmente en pagos fallidos

#### Causa
El Payment Intent no tiene `latest_charge` cuando el pago falla antes de completarse.

#### Solución
Ya corregido en v30+. El código ahora:
1. Intenta obtener método desde `payment_method` expandido
2. Luego desde `latest_charge.payment_method_details`
3. Finalmente usa `payment_method_types[0]` como fallback

#### Verificación
\`\`\`sql
SELECT 
  id,
  order_id,
  payment_method,
  status,
  error_message
FROM payments
WHERE payment_method = 'paypal'
ORDER BY created_at DESC;
\`\`\`

---

### 3. Race Condition: Webhook Llega Antes que la Orden

#### Síntoma
- Webhook recibe evento pero no encuentra la orden
- Logs: "Order not found for payment intent"

#### Causa
El webhook de Stripe puede llegar antes de que la orden se actualice con `payment_intent_id`.

#### Solución Original (v23-v28)
Lógica de reintento con delay de 2 segundos.

#### Solución Mejorada (v29+)
Buscar orden por `order_number` (del metadata) en lugar de `payment_intent_id`.

\`\`\`typescript
// Antes (race condition)
const order = await supabase
  .from('orders')
  .select('*')
  .eq('payment_intent_id', paymentIntent.id)

// Después (sin race condition)
const orderNumber = paymentIntent.metadata.orderNumber
const order = await supabase
  .from('orders')
  .select('*')
  .eq('order_number', orderNumber)
\`\`\`

---

### 4. Modal de WhatsApp No Aparece Después de PayPal

#### Síntoma
- Pago con tarjeta: modal de WhatsApp aparece ✅
- Pago con PayPal: solo botón "Ir al Menú" ❌

#### Causa
El `orderId` no se incluye en el `return_url` de PayPal.

#### Solución
Ya corregido en v28+. El componente `PaymentForm` ahora recibe `createdOrderId` en lugar de `orderSuccess?.orderId`.

\`\`\`typescript
// Antes (incorrecto)
<PaymentForm orderId={orderSuccess?.orderId} />

// Después (correcto)
<PaymentForm orderId={createdOrderId} />
\`\`\`

---

### 5. Error "Dynamic server usage: no-store fetch"

#### Síntoma
Error en rutas API que usan Redis:
\`\`\`
Dynamic server usage: no-store fetch https://xxx.upstash.io/pipeline
\`\`\`

#### Causa
Next.js intenta cachear rutas que hacen llamadas dinámicas a servicios externos.

#### Solución
Ya corregido en v27+. Agregar a todas las rutas que usan Redis:

\`\`\`typescript
export const dynamic = 'force-dynamic'
export const revalidate = 0
\`\`\`

---

### 6. JWT Token Inválido

#### Síntoma
- Error: "Invalid token format - expected 3 parts, got 1"
- Error: "Token verification failed"

#### Causas Comunes

**A. Token no se envía correctamente**

\`\`\`typescript
// Verificar en browser console
console.log(sessionStorage.getItem('table_token'))
\`\`\`

**B. JWT_SECRET no coincide**

El secret usado para firmar debe ser el mismo que para verificar.

\`\`\`bash
# Verificar en Vercel Dashboard
JWT_SECRET=xxx  # Debe ser el mismo en todos los environments
\`\`\`

**C. Token expirado**

\`\`\`typescript
// Verificar expiración
const payload = JSON.parse(atob(token.split('.')[1]))
console.log('Expires:', new Date(payload.exp * 1000))
\`\`\`

**D. Modo desarrollo sin token**

\`\`\`bash
# En development, JWT no es requerido por defecto
NEXT_PUBLIC_REQUIRE_JWT=false  # o no establecer

# Para probar con JWT en development
NEXT_PUBLIC_REQUIRE_JWT=true
\`\`\`

#### Solución
\`\`\`bash
# 1. Generar nuevo token
curl -X POST https://your-domain.vercel.app/api/puntacana/menu/token \
  -H "Content-Type: application/json" \
  -d '{"table_id": "12", "order_type": "R"}'

# 2. Verificar token
curl "https://your-domain.vercel.app/api/puntacana/menu/validate?token=JWT_TOKEN"

# 3. Usar token en app
https://your-domain.vercel.app?token=JWT_TOKEN
\`\`\`

---

### 7. Orden con requires_payment=false

#### Síntoma
- Orden creada con `requires_payment: false` cuando debería ser `true`
- Payment Intent creado pero orden no requiere pago

#### Causa
Lógica incorrecta en `/api/orders` que establecía `requires_payment` basado en la presencia de `paymentIntentId` (que aún no existe al crear la orden).

#### Solución
Ya corregido en v26+. Ahora `requires_payment` se calcula basado en:
- `order_type !== 'C'` (no es orden de camarero)
- `NEXT_PUBLIC_REQUIRE_PAYMENT_R === 'true'` (pagos requeridos)

\`\`\`typescript
const requiresPayment = 
  orderType !== 'C' && 
  process.env.NEXT_PUBLIC_REQUIRE_PAYMENT_R === 'true'
\`\`\`

---

### 8. Columna error_message No Existe

#### Síntoma
- Worker falla al marcar evento como "failed"
- Update silencioso sin error visible

#### Causa
La tabla `webhook_events` no tenía columna `error_message`.

#### Solución
Ejecutar script SQL:

\`\`\`sql
-- scripts/08-add-webhook-error-message.sql
ALTER TABLE webhook_events 
ADD COLUMN IF NOT EXISTS error_message TEXT;
\`\`\`

---

### 9. Botón "Revisar Pedido" No Funciona

#### Síntoma
- Clic en "Revisar Pedido" no hace nada
- No aparece la pantalla de revisión

#### Causa
El componente `FloatingCart` solo se renderiza cuando `totalItems > 0`.

#### Solución
No es un bug, es el comportamiento esperado. Para ver el botón:
1. Agregar items al carrito desde el menú
2. El FloatingCart aparecerá automáticamente
3. Hacer clic en "Revisar Pedido"

---

### 10. Vercel Cron Job No Se Ejecuta

#### Síntoma
- Worker configurado en `vercel.json` pero no se ejecuta
- Eventos se quedan en "queued"

#### Causas Comunes

**A. No está en producción**

Los cron jobs solo funcionan en producción, no en preview.

**Solución:**
\`\`\`bash
# Deploy a producción
vercel --prod

# Esperar 1-2 minutos para que el cron se active
\`\`\`

**B. Configuración incorrecta**

\`\`\`json
// vercel.json
{
  "crons": [
    {
      "path": "/api/workers/process-webhooks",
      "schedule": "* * * * *"  // Cada minuto
    }
  ]
}
\`\`\`

**C. Timeout del worker**

El worker tarda más de 10 segundos (Hobby plan).

**Solución:** Upgrade a Pro plan (60s timeout) o optimizar worker.

#### Verificación
\`\`\`bash
# Ver logs del cron en Vercel Dashboard
# Functions → Cron Jobs → View Logs
\`\`\`

---

### 11. Carrito No Se Vacía Después de Pago Exitoso

#### Síntoma
- Usuario completa el pago en Stripe
- Regresa a la página de retorno
- Al hacer clic en "No" al modal de WhatsApp, el carrito todavía tiene items
- Al hacer clic en "Sí" al modal de WhatsApp, el carrito aparece vacío

#### Causa
El problema ocurre porque:
1. El `localStorage` se limpia correctamente cuando el pago es exitoso
2. Sin embargo, el **estado del CartContext** no se actualiza
3. El CartContext está en el `layout.tsx`, por lo que NO se desmonta al navegar entre páginas
4. Cuando el usuario navega de `/checkout/return` a `/`, el estado del carrito permanece con los items antiguos
5. El useEffect que carga desde localStorage solo se ejecuta al montar el componente (primera carga), no en navegaciones subsecuentes

**¿Por qué funciona cuando el usuario da "Sí" a WhatsApp?**
- Cuando se abre WhatsApp, el navegador puede cambiar de pestaña/aplicación
- Esto puede causar que la página se recargue o que haya más tiempo para que el estado se sincronice
- Sin embargo, esto es inconsistente y no confiable

#### Solución
Usar el hook `useCart()` en la página de retorno para limpiar tanto el localStorage como el estado del CartContext:

\`\`\`typescript
// app/checkout/return/page.tsx
'use client'

import { useCart } from '@/lib/cart-context'

export default function ReturnPage() {
  const { clearCart } = useCart()
  
  useEffect(() => {
    // ... código de polling del payment intent ...
    
    if (paymentIntent.status === 'succeeded') {
      // Limpiar tanto localStorage como el estado del carrito
      clearCart()
      setStatus('succeeded')
      // ... resto del código ...
    }
  }, [clearCart])
}
\`\`\`

También asegurar que `clearCart()` en el CartContext limpie en el orden correcto:

\`\`\`typescript
// lib/cart-context.tsx
const clearCart = useCallback(() => {
  console.log("[v0] CartContext: Clearing cart")
  // 1. Primero limpiar localStorage
  localStorage.removeItem("restaurant-cart")
  console.log("[v0] CartContext: localStorage cleared")
  
  // 2. Luego actualizar el estado
  setCart([])
  console.log("[v0] CartContext: Cart state cleared")
}, [])
\`\`\`

#### Verificación
\`\`\`bash
# 1. Agregar items al carrito
# 2. Completar el pago
# 3. En la página de retorno, abrir DevTools Console
# 4. Verificar logs:
[v0] CartContext: Clearing cart
[v0] CartContext: localStorage cleared
[v0] CartContext: Cart state cleared

# 5. Hacer clic en "No" al modal de WhatsApp
# 6. Verificar que el carrito esté vacío en la página principal
\`\`\`

#### Prevención
- **Siempre** usar `clearCart()` del CartContext en lugar de manipular localStorage directamente
- **Nunca** asumir que limpiar localStorage automáticamente actualiza el estado de React
- **Recordar** que los contextos en el layout persisten entre navegaciones

---

### 12. Race Condition en clearCart()

#### Síntoma
- `clearCart()` se llama pero el carrito se vuelve a llenar inmediatamente
- Logs muestran que localStorage se limpia pero luego se guarda de nuevo

#### Causa
El CartContext tiene un useEffect que guarda el carrito en localStorage cada vez que el estado `cart` cambia:

\`\`\`typescript
useEffect(() => {
  localStorage.setItem("restaurant-cart", JSON.stringify(cart))
}, [cart])
\`\`\`

Cuando `clearCart()` hace `setCart([])`, este useEffect se dispara y guarda `[]` en localStorage. Si `clearCart()` luego hace `localStorage.removeItem()`, hay una race condition donde el orden de ejecución no está garantizado.

#### Solución
Reordenar `clearCart()` para limpiar localStorage ANTES de actualizar el estado:

\`\`\`typescript
const clearCart = useCallback(() => {
  // 1. Primero limpiar localStorage (antes de setCart)
  localStorage.removeItem("restaurant-cart")
  
  // 2. Luego actualizar el estado (esto dispara el useEffect)
  setCart([])
}, [])
\`\`\`

De esta manera:
1. localStorage se limpia primero
2. `setCart([])` se ejecuta
3. El useEffect se dispara y guarda `[]` en localStorage
4. Aunque se guarde `[]`, el carrito está vacío de todas formas

#### Alternativa
Deshabilitar el useEffect de guardado cuando se está limpiando:

\`\`\`typescript
const [isClearing, setIsClearing] = useState(false)

useEffect(() => {
  if (!isClearing) {
    localStorage.setItem("restaurant-cart", JSON.stringify(cart))
  }
}, [cart, isClearing])

const clearCart = useCallback(() => {
  setIsClearing(true)
  localStorage.removeItem("restaurant-cart")
  setCart([])
  setTimeout(() => setIsClearing(false), 0)
}, [])
\`\`\`

---

## Herramientas de Diagnóstico

### 1. Endpoints de Admin

\`\`\`bash
# Stats de la cola
GET /api/admin/queue-stats

# Disparar worker manualmente
GET /api/admin/process-now

# Disparar worker (alternativo)
POST /api/admin/trigger-worker
\`\`\`

### 2. Queries SQL Útiles

\`\`\`sql
-- Webhooks pendientes
SELECT * FROM webhook_events 
WHERE status IN ('queued', 'processing')
ORDER BY processed_at DESC;

-- Webhooks fallidos
SELECT * FROM webhook_events 
WHERE status = 'failed'
ORDER BY processed_at DESC;

-- Órdenes sin pago
SELECT o.*, p.status as payment_status
FROM orders o
LEFT JOIN payments p ON o.id = p.order_id
WHERE o.requires_payment = true
AND (p.status IS NULL OR p.status != 'succeeded');

-- Pagos fallidos
SELECT * FROM payments
WHERE status = 'failed'
ORDER BY created_at DESC;
\`\`\`

### 3. Logs de Debug

Buscar en Vercel Dashboard → Functions → Logs:

\`\`\`
[v0] Worker: ===== WEBHOOK WORKER STARTED
[v0] Worker: Processing event...
[v0] Worker: ✅ Event processed successfully
[v0] Queue: Enqueued event
[v0] Queue: Dequeued event
[v0] Stripe Webhook: Received event
\`\`\`

---

## Contacto de Soporte

Si el problema persiste después de seguir esta guía:

1. **Recopilar información:**
   - Logs de Vercel
   - Query de `webhook_events` y `payments`
   - Screenshots del error
   - Pasos para reproducir

2. **Crear issue en GitHub** con toda la información

3. **Canales de soporte:**
   - GitHub Issues
   - Email: dev@restaurant.com
   - Slack: #dev-restaurant
