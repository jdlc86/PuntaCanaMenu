import { Redis } from "@upstash/redis"

export interface WebhookQueueItem {
  eventId: string
  eventType: string
  paymentIntentId: string
  timestamp: number
  retryCount?: number
}

const QUEUE_KEY = "stripe_webhooks"
const PROCESSING_KEY = "stripe_webhooks:processing"
const FAILED_KEY = "stripe_webhooks:failed"
const MAX_RETRIES = 3

let redisClient: Redis | null = null

/**
 * Get or create Redis client with lazy initialization
 */
function getRedisClient(): Redis {
  console.log("[v0] Redis Queue: Getting Redis client...")

  const url = process.env.KV_REST_API_URL || process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.KV_REST_API_TOKEN

  console.log("[v0] Redis Queue: Environment check:")
  console.log("[v0] Redis Queue: - KV_REST_API_URL:", url ? "SET" : "MISSING")
  console.log("[v0] Redis Queue: - KV_REST_API_TOKEN:", token ? "SET (length: " + token?.length + ")" : "MISSING")

  if (!url || !token) {
    console.error("[v0] Redis Queue: ❌ Missing Redis environment variables!")
    throw new Error("Redis environment variables not configured. Please set KV_REST_API_URL and KV_REST_API_TOKEN.")
  }

  try {
    new URL(url)
    console.log("[v0] Redis Queue: URL format valid:", url)
  } catch (error) {
    console.error("[v0] Redis Queue: ❌ Invalid URL format:", url)
    throw new Error(`Invalid Redis URL format: ${url}`)
  }

  if (!redisClient) {
    console.log("[v0] Redis Queue: Creating new Redis client...")
    redisClient = new Redis({
      url,
      token,
    })
    console.log("[v0] Redis Queue: ✅ Redis client created successfully")
  }

  return redisClient
}

/**
 * Enqueue a webhook event for processing
 */
export async function enqueueWebhook(item: WebhookQueueItem): Promise<void> {
  console.log("[v0] Queue: Enqueuing webhook event:", item.eventId)

  try {
    const redis = getRedisClient()
    await redis.lpush(QUEUE_KEY, JSON.stringify(item))
    console.log("[v0] Queue: Event enqueued successfully")
  } catch (error) {
    console.error("[v0] Queue: ❌ Error enqueuing event:", error)
    console.error("[v0] Queue: Error details:", error instanceof Error ? error.message : String(error))
    console.error("[v0] Queue: Error stack:", error instanceof Error ? error.stack : "No stack")
    throw error
  }
}

/**
 * Dequeue a webhook event for processing
 * Returns null if queue is empty
 */
export async function dequeueWebhook(): Promise<WebhookQueueItem | null> {
  console.log("[v0] Queue: Attempting to dequeue event...")

  try {
    const redis = getRedisClient()
    console.log("[v0] Queue: Redis client obtained, calling rpop...")

    const result = await redis.rpop(QUEUE_KEY)
    console.log("[v0] Queue: rpop result:", result ? "GOT EVENT" : "QUEUE EMPTY")
    console.log("[v0] Queue: rpop result type:", typeof result)

    if (!result) {
      console.log("[v0] Queue: No events in queue")
      return null
    }

    // Upstash Redis client may auto-deserialize, so check type first
    let item: WebhookQueueItem
    if (typeof result === "string") {
      console.log("[v0] Queue: Result is string, parsing JSON...")
      item = JSON.parse(result)
    } else if (typeof result === "object") {
      console.log("[v0] Queue: Result is already an object, using directly...")
      item = result as WebhookQueueItem
    } else {
      console.error("[v0] Queue: Unexpected result type:", typeof result)
      throw new Error(`Unexpected result type from Redis: ${typeof result}`)
    }

    // Move to processing queue (always stringify for consistency)
    const itemString = typeof result === "string" ? result : JSON.stringify(result)
    await redis.lpush(PROCESSING_KEY, itemString)
    console.log("[v0] Queue: Event moved to processing queue")

    console.log("[v0] Queue: Dequeued event:", item.eventId, "Type:", item.eventType)
    return item
  } catch (error) {
    console.error("[v0] Queue: ❌ Error dequeuing event:", error)
    console.error("[v0] Queue: Error details:", error instanceof Error ? error.message : String(error))
    console.error("[v0] Queue: Error stack:", error instanceof Error ? error.stack : "No stack")
    throw error
  }
}

/**
 * Mark a webhook event as successfully processed
 */
export async function markWebhookProcessed(eventId: string): Promise<void> {
  console.log("[v0] Queue: Marking event as processed:", eventId)

  try {
    const redis = getRedisClient()

    // Remove from processing queue
    const processingItems = await redis.lrange(PROCESSING_KEY, 0, -1)
    console.log("[v0] Queue: Processing queue length:", processingItems.length)

    for (let i = 0; i < processingItems.length; i++) {
      const rawItem = processingItems[i]
      let item: WebhookQueueItem

      if (typeof rawItem === "string") {
        item = JSON.parse(rawItem)
      } else if (typeof rawItem === "object" && rawItem !== null) {
        item = rawItem as WebhookQueueItem
      } else {
        console.error("[v0] Queue: Unexpected item type:", typeof rawItem)
        continue
      }

      if (item.eventId === eventId) {
        await redis.lrem(PROCESSING_KEY, 1, processingItems[i])
        console.log("[v0] Queue: ✅ Event removed from processing queue")
        break
      }
    }
  } catch (error) {
    console.error("[v0] Queue: ❌ Error marking event as processed:", error)
    throw error
  }
}

/**
 * Mark a webhook event as failed and retry or move to failed queue
 */
export async function markWebhookFailed(eventId: string, error: string): Promise<void> {
  console.log("[v0] Queue: Marking event as failed:", eventId, "Error:", error)

  try {
    const redis = getRedisClient()

    // Find the item in processing queue
    const processingItems = await redis.lrange(PROCESSING_KEY, 0, -1)

    for (let i = 0; i < processingItems.length; i++) {
      const rawItem = processingItems[i]
      let item: WebhookQueueItem

      if (typeof rawItem === "string") {
        item = JSON.parse(rawItem)
      } else if (typeof rawItem === "object" && rawItem !== null) {
        item = rawItem as WebhookQueueItem
      } else {
        console.error("[v0] Queue: Unexpected item type:", typeof rawItem)
        continue
      }

      if (item.eventId === eventId) {
        const retryCount = (item.retryCount || 0) + 1

        // Remove from processing queue
        await redis.lrem(PROCESSING_KEY, 1, processingItems[i])

        if (retryCount < MAX_RETRIES) {
          // Retry with exponential backoff
          const backoffSeconds = Math.pow(2, retryCount) // 2, 4, 8 seconds
          console.log(`[v0] Queue: Retrying event in ${backoffSeconds} seconds (attempt ${retryCount}/${MAX_RETRIES})`)

          const updatedItem = { ...item, retryCount }

          // Re-enqueue with delay (using timestamp for manual delay handling)
          setTimeout(async () => {
            await redis.lpush(QUEUE_KEY, JSON.stringify(updatedItem))
            console.log("[v0] Queue: Event re-enqueued for retry")
          }, backoffSeconds * 1000)
        } else {
          // Max retries reached, move to failed queue
          console.log("[v0] Queue: Max retries reached, moving to failed queue")
          await redis.lpush(FAILED_KEY, JSON.stringify({ ...item, error, failedAt: Date.now() }))
        }

        break
      }
    }
  } catch (error) {
    console.error("[v0] Queue: ❌ Error marking event as failed:", error)
    throw error
  }
}

/**
 * Get queue statistics
 */
export async function getQueueStats() {
  console.log("[v0] Queue: Getting queue stats...")

  try {
    const redis = getRedisClient()

    const [pending, processing, failed] = await Promise.all([
      redis.llen(QUEUE_KEY),
      redis.llen(PROCESSING_KEY),
      redis.llen(FAILED_KEY),
    ])

    const stats = {
      pending,
      processing,
      failed,
    }

    console.log("[v0] Queue: Stats retrieved:", JSON.stringify(stats))
    return stats
  } catch (error) {
    console.error("[v0] Queue: ❌ Error getting queue stats:", error)
    console.error("[v0] Queue: Error details:", error instanceof Error ? error.message : String(error))
    throw error
  }
}
