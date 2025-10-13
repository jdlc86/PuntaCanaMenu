import { NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { createServiceClient } from "@/lib/supabase/server"
import { enqueueWebhook } from "@/lib/redis-queue"
import { processWebhookEvent } from "@/lib/webhook-processor"
import type Stripe from "stripe"

export const dynamic = "force-dynamic"
export const revalidate = 0

const IMMEDIATE_PROCESSING_TIMEOUT = 4000 // 4 seconds for processing
const SUPABASE_OPERATION_TIMEOUT = 2000 // 2 seconds for Supabase operations
const IMMEDIATE_PROCESSING_ENABLED = true

// Circuit breaker simple: si múltiples operaciones fallan, desactivar temporalmente
let supabaseFailureCount = 0
let lastSupabaseFailure = 0
const CIRCUIT_BREAKER_THRESHOLD = 5 // Después de 5 fallos consecutivos
const CIRCUIT_BREAKER_RESET_TIME = 60000 // Resetear después de 1 minuto

function isSupabaseHealthy(): boolean {
  const now = Date.now()
  // Resetear contador si ha pasado suficiente tiempo
  if (now - lastSupabaseFailure > CIRCUIT_BREAKER_RESET_TIME) {
    supabaseFailureCount = 0
  }
  return supabaseFailureCount < CIRCUIT_BREAKER_THRESHOLD
}

function recordSupabaseFailure() {
  supabaseFailureCount++
  lastSupabaseFailure = Date.now()
  if (supabaseFailureCount >= CIRCUIT_BREAKER_THRESHOLD) {
    console.warn(
      `[v0] Stripe Webhook: ⚠️ Circuit breaker OPEN - Supabase appears unhealthy (${supabaseFailureCount} failures)`,
    )
  }
}

function recordSupabaseSuccess() {
  supabaseFailureCount = 0
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(errorMessage)), timeoutMs)),
  ])
}

export async function POST(request: Request) {
  console.log("[v0] Stripe Webhook: ===== NEW WEBHOOK REQUEST =====")
  console.log("[v0] Stripe Webhook: Request received at:", new Date().toISOString())

  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    console.error("[v0] Stripe Webhook: ERROR - No signature in request")
    return NextResponse.json({ error: "No signature" }, { status: 400 })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret) {
    console.warn(
      "[v0] Stripe Webhook: WARNING - STRIPE_WEBHOOK_SECRET not configured. Webhook verification skipped (development mode).",
    )
    return NextResponse.json(
      {
        warning: "Webhook secret not configured. Configure STRIPE_WEBHOOK_SECRET for production.",
      },
      { status: 200 },
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    console.log("[v0] Stripe Webhook: ✅ Signature verified successfully")
    console.log("[v0] Stripe Webhook: Event ID:", event.id)
    console.log("[v0] Stripe Webhook: Event type:", event.type)
  } catch (error) {
    console.error("[v0] Stripe Webhook: ❌ Signature verification FAILED")
    console.error("[v0] Stripe Webhook: Error details:", error instanceof Error ? error.message : String(error))
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const supabase = createServiceClient()
  const paymentIntent = event.data.object as Stripe.PaymentIntent
  console.log("[v0] Stripe Webhook: Payment Intent ID:", paymentIntent.id)

  const supabaseHealthy = isSupabaseHealthy()
  console.log("[v0] Stripe Webhook: Supabase health status:", supabaseHealthy ? "healthy" : "unhealthy")

  let eventRecorded = false
  let shouldProcessImmediately = IMMEDIATE_PROCESSING_ENABLED && supabaseHealthy

  if (supabaseHealthy) {
    try {
      // Verificar si el evento ya existe (con timeout)
      const { data: existingEvent, error: checkError } = await withTimeout(
        supabase.from("webhook_events").select("id, status").eq("event_id", event.id).single(),
        SUPABASE_OPERATION_TIMEOUT,
        "Supabase check timeout",
      )

      if (checkError && checkError.code !== "PGRST116") {
        console.warn("[v0] Stripe Webhook: Warning checking for existing event:", checkError.message)
      }

      if (existingEvent) {
        console.log("[v0] Stripe Webhook: ⚠️ Event already processed:", event.id, "Status:", existingEvent.status)
        recordSupabaseSuccess()
        return NextResponse.json({ received: true, status: existingEvent.status })
      }

      // Registrar nuevo evento (con timeout)
      const { error: insertError } = await withTimeout(
        supabase.from("webhook_events").insert({
          event_id: event.id,
          event_type: event.type,
          payment_intent_id: paymentIntent.id,
          status: "processing",
        }),
        SUPABASE_OPERATION_TIMEOUT,
        "Supabase insert timeout",
      )

      if (insertError) {
        throw insertError
      }

      console.log("[v0] Stripe Webhook: ✅ Webhook event recorded with status 'processing'")
      eventRecorded = true
      recordSupabaseSuccess()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      console.warn("[v0] Stripe Webhook: ⚠️ Failed to record event in Supabase:", errorMessage)
      recordSupabaseFailure()
      shouldProcessImmediately = false // No procesar inmediatamente si Supabase falló
    }
  } else {
    console.log("[v0] Stripe Webhook: ⚠️ Skipping Supabase recording (circuit breaker open)")
    shouldProcessImmediately = false
  }

  let enqueuedInRedis = false
  try {
    await enqueueWebhook({
      eventId: event.id,
      eventType: event.type,
      paymentIntentId: paymentIntent.id,
      timestamp: Date.now(),
    })
    console.log("[v0] Stripe Webhook: ✅ Event enqueued in Redis")
    enqueuedInRedis = true
  } catch (queueError) {
    console.error("[v0] Stripe Webhook: ❌ CRITICAL - Failed to enqueue in Redis:", queueError)

    // Fallback: Marcar en Supabase para procesamiento manual
    if (supabaseHealthy && eventRecorded) {
      try {
        await supabase
          .from("webhook_events")
          .update({
            status: "queued",
            error_message: "Redis unavailable - requires manual processing",
          })
          .eq("event_id", event.id)
        console.log("[v0] Stripe Webhook: ⚠️ Event marked in Supabase for manual processing (Redis unavailable)")
      } catch (fallbackError) {
        console.error("[v0] Stripe Webhook: ❌ CRITICAL - Both Redis and Supabase failed:", fallbackError)
      }
    }
  }

  if (shouldProcessImmediately) {
    console.log("[v0] Stripe Webhook: Attempting immediate processing...")

    try {
      await withTimeout(processWebhookEvent(event, supabase), IMMEDIATE_PROCESSING_TIMEOUT, "Processing timeout")

      // Actualizar status a processed
      if (eventRecorded) {
        await supabase.from("webhook_events").update({ status: "processed" }).eq("event_id", event.id)
      }

      console.log("[v0] Stripe Webhook: ✅ Event processed IMMEDIATELY (latency: <4s)")
      return NextResponse.json({ received: true, status: "processed", method: "immediate" })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      console.log("[v0] Stripe Webhook: ⚠️ Immediate processing failed:", errorMessage)
      console.log("[v0] Stripe Webhook: Event already queued, worker will process it")

      // Actualizar status a queued si fue registrado
      if (eventRecorded) {
        try {
          await supabase.from("webhook_events").update({ status: "queued" }).eq("event_id", event.id)
        } catch (updateError) {
          console.warn("[v0] Stripe Webhook: Warning updating status to queued:", updateError)
        }
      }
    }
  } else {
    console.log("[v0] Stripe Webhook: Skipping immediate processing (Supabase unhealthy or disabled)")
  }

  console.log("[v0] Stripe Webhook: ✅ Returning 200 OK to Stripe (event queued for processing)")
  return NextResponse.json({
    received: true,
    status: enqueuedInRedis ? "queued" : "failed",
    method: enqueuedInRedis ? "batch" : "manual",
    supabaseHealthy,
  })
}
