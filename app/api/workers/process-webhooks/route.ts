import { NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { createServiceClient } from "@/lib/supabase/server"
import { dequeueWebhook, markWebhookProcessed, markWebhookFailed, getQueueStats } from "@/lib/redis-queue"
import { processWebhookEvent } from "@/lib/webhook-processor"

export const dynamic = "force-dynamic"
export const revalidate = 0
export const maxDuration = 60

const MAX_BATCH_SIZE = 20 // Process up to 20 events per execution
const MAX_PROCESSING_TIME = 50000 // 50 seconds (leave 10s buffer for Vercel's 60s limit)

export async function GET() {
  console.log("[v0] Worker: ===== WEBHOOK WORKER STARTED (BATCH MODE) =====")
  console.log("[v0] Worker: Started at:", new Date().toISOString())
  console.log("[v0] Worker: Max batch size:", MAX_BATCH_SIZE)

  const startTime = Date.now()
  const supabase = createServiceClient()
  let processedCount = 0
  let failedCount = 0
  let fallbackProcessedCount = 0

  try {
    let initialStats
    try {
      initialStats = await getQueueStats()
      console.log("[v0] Worker: Initial queue stats:", JSON.stringify(initialStats, null, 2))
    } catch (redisError) {
      console.warn("[v0] Worker: ⚠️ Redis unavailable, will process Supabase fallback queue")
      initialStats = { pending: 0, processing: 0, failed: 0 }
    }

    while (processedCount < MAX_BATCH_SIZE) {
      const elapsedTime = Date.now() - startTime
      if (elapsedTime > MAX_PROCESSING_TIME) {
        console.log("[v0] Worker: ⏱️ Approaching time limit, stopping batch processing")
        break
      }

      let queueItem
      try {
        queueItem = await dequeueWebhook()
      } catch (redisError) {
        console.warn("[v0] Worker: ⚠️ Redis dequeue failed, switching to Supabase fallback")
        break // Salir del loop de Redis y procesar desde Supabase
      }

      if (!queueItem) {
        console.log("[v0] Worker: No more events in Redis queue")
        break
      }

      console.log(`[v0] Worker: Processing event ${processedCount + 1}/${MAX_BATCH_SIZE}:`, queueItem.eventId)
      console.log("[v0] Worker: Event type:", queueItem.eventType)
      console.log("[v0] Worker: Retry count:", queueItem.retryCount || 0)

      await supabase.from("webhook_events").update({ status: "processing" }).eq("event_id", queueItem.eventId)

      try {
        const event = await stripe.events.retrieve(queueItem.eventId)
        await processWebhookEvent(event, supabase)

        await markWebhookProcessed(queueItem.eventId)

        const { data: updatedWebhook, error: webhookUpdateError } = await supabase
          .from("webhook_events")
          .update({ status: "processed" })
          .eq("event_id", queueItem.eventId)
          .select()

        if (webhookUpdateError) {
          console.error("[v0] Worker: ❌ Error updating webhook status:", webhookUpdateError)
        } else if (!updatedWebhook || updatedWebhook.length === 0) {
          console.error("[v0] Worker: ⚠️ No webhook_events row updated:", queueItem.eventId)
        } else {
          console.log("[v0] Worker: ✅ Event processed successfully:", queueItem.eventId)
        }

        processedCount++
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        console.error("[v0] Worker: ❌ Error processing event:", queueItem.eventId, errorMessage)

        try {
          await markWebhookFailed(queueItem.eventId, errorMessage)
        } catch (redisError) {
          console.warn("[v0] Worker: ⚠️ Failed to mark as failed in Redis:", redisError)
        }

        await supabase
          .from("webhook_events")
          .update({
            status: "failed",
            error_message: errorMessage,
          })
          .eq("event_id", queueItem.eventId)

        failedCount++
      }
    }

    if (processedCount < MAX_BATCH_SIZE) {
      console.log("[v0] Worker: Checking Supabase for queued events (fallback mode)...")

      const { data: queuedEvents, error: queuedError } = await supabase
        .from("webhook_events")
        .select("event_id, event_type, payment_intent_id")
        .eq("status", "queued")
        .order("processed_at", { ascending: true })
        .limit(MAX_BATCH_SIZE - processedCount)

      if (queuedError) {
        console.error("[v0] Worker: ❌ Error fetching queued events from Supabase:", queuedError)
      } else if (queuedEvents && queuedEvents.length > 0) {
        console.log(`[v0] Worker: Found ${queuedEvents.length} queued events in Supabase`)

        for (const queuedEvent of queuedEvents) {
          const elapsedTime = Date.now() - startTime
          if (elapsedTime > MAX_PROCESSING_TIME) {
            console.log("[v0] Worker: ⏱️ Approaching time limit, stopping fallback processing")
            break
          }

          console.log(`[v0] Worker: Processing fallback event:`, queuedEvent.event_id)

          await supabase.from("webhook_events").update({ status: "processing" }).eq("event_id", queuedEvent.event_id)

          try {
            const event = await stripe.events.retrieve(queuedEvent.event_id)
            await processWebhookEvent(event, supabase)

            await supabase.from("webhook_events").update({ status: "processed" }).eq("event_id", queuedEvent.event_id)

            console.log("[v0] Worker: ✅ Fallback event processed successfully:", queuedEvent.event_id)
            fallbackProcessedCount++
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error)
            console.error("[v0] Worker: ❌ Error processing fallback event:", queuedEvent.event_id, errorMessage)

            await supabase
              .from("webhook_events")
              .update({
                status: "failed",
                error_message: errorMessage,
              })
              .eq("event_id", queuedEvent.event_id)

            failedCount++
          }
        }
      } else {
        console.log("[v0] Worker: No queued events in Supabase")
      }
    }

    let finalStats
    try {
      finalStats = await getQueueStats()
    } catch (redisError) {
      console.warn("[v0] Worker: ⚠️ Redis unavailable for final stats")
      finalStats = { pending: 0, processing: 0, failed: 0 }
    }

    const elapsedTime = Date.now() - startTime

    console.log("[v0] Worker: ===== BATCH PROCESSING COMPLETE =====")
    console.log("[v0] Worker: Processed from Redis:", processedCount, "events")
    console.log("[v0] Worker: Processed from Supabase fallback:", fallbackProcessedCount, "events")
    console.log("[v0] Worker: Failed:", failedCount, "events")
    console.log("[v0] Worker: Total processed:", processedCount + fallbackProcessedCount, "events")
    console.log("[v0] Worker: Elapsed time:", elapsedTime, "ms")
    console.log("[v0] Worker: Final queue stats:", JSON.stringify(finalStats, null, 2))

    return NextResponse.json({
      success: true,
      processed: processedCount,
      fallbackProcessed: fallbackProcessedCount,
      totalProcessed: processedCount + fallbackProcessedCount,
      failed: failedCount,
      elapsedTime,
      initialStats,
      finalStats,
    })
  } catch (error) {
    console.error("[v0] Worker: ❌ Worker error:", error)
    return NextResponse.json(
      {
        error: "Worker error",
        message: error instanceof Error ? error.message : String(error),
        processed: processedCount,
        fallbackProcessed: fallbackProcessedCount,
        failed: failedCount,
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  console.log("[v0] Worker: POST called, delegating to GET")
  return GET()
}
