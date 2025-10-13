# Queue System Documentation

## Overview

The webhook processing system uses a **hybrid architecture** that combines immediate processing with Redis-based queue as a fallback. This ensures ultra-low latency (< 1s) for 95%+ of webhooks while maintaining robustness with automatic retries for failed events.

## Architecture

\`\`\`
Stripe → Webhook Endpoint → [Immediate Processing (4s timeout)]
         (< 100ms)           ├─→ ✅ Success → Mark as "processed" (99% of cases)
                             └─→ ❌ Fail/Timeout → Redis Queue → Worker → Database
                                                    (LPUSH)      (RPOP)   (Update)
\`\`\`

### Processing Modes

#### 1. **Immediate Processing (Primary - 95%+ of events)**
- Webhook processes event synchronously
- Timeout: 4 seconds
- Updates database directly
- Returns 200 OK to Stripe with `method: "immediate"`
- **Latency: < 1 second**

#### 2. **Batch Processing (Fallback - <5% of events)**
- Used when immediate processing fails or times out
- Event enqueued to Redis
- Worker processes in batches (up to 20 events/minute)
- Returns 200 OK to Stripe with `method: "batch"`
- **Latency: 1-60 seconds**

### Components

1. **Webhook Endpoint** (`/api/webhooks/stripe`)
   - Verifies Stripe signature
   - Records event in `webhook_events` table with status "processing"
   - **Attempts immediate processing** (new)
   - If successful: marks as "processed" and returns
   - If fails: enqueues to Redis and marks as "queued"
   - Returns 200 OK immediately (< 100ms)

2. **Redis Queue** (`lib/redis-queue.ts`)
   - Main queue: `stripe_webhooks`
   - Processing queue: `stripe_webhooks:processing`
   - Failed queue: `stripe_webhooks:failed`
   - Implements retry logic with exponential backoff

3. **Worker** (`/api/workers/process-webhooks`)
   - Processes events from the queue **in batches** (new)
   - Processes up to 20 events per execution
   - Updates payments and orders in database
   - Marks events as "processed" or "failed"
   - Runs every minute via Vercel Cron

4. **Shared Processor** (`lib/webhook-processor.ts`) (new)
   - Common logic used by both immediate and batch processing
   - Handles all webhook event types
   - Updates payments and orders
   - Detects payment method (card, paypal, etc.)

## Configuration

### Immediate Processing Settings

\`\`\`typescript
// In /api/webhooks/stripe/route.ts
const IMMEDIATE_PROCESSING_TIMEOUT = 4000 // 4 seconds
const IMMEDIATE_PROCESSING_ENABLED = true
\`\`\`

### Worker Settings

\`\`\`typescript
// In /api/workers/process-webhooks/route.ts
const MAX_BATCH_SIZE = 20 // Process up to 20 events per execution
const MAX_PROCESSING_TIME = 50000 // 50 seconds (leave 10s buffer)
\`\`\`

## Queue Operations

### Enqueue Event (Fallback Only)
\`\`\`typescript
await enqueueWebhook({
  eventId: event.id,
  eventType: event.type,
  paymentIntentId: paymentIntent.id,
  timestamp: Date.now(),
})
\`\`\`

### Process Event Immediately (Primary)
\`\`\`typescript
try {
  await Promise.race([
    processWebhookEvent(event, supabase),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('timeout')), 4000)
    )
  ])
  // Success: mark as processed
  await supabase.from("webhook_events")
    .update({ status: "processed" })
    .eq("event_id", event.id)
} catch (error) {
  // Failure: enqueue for batch processing
  await enqueueWebhook(...)
}
\`\`\`

### Process Events in Batch (Worker)
\`\`\`typescript
let processed = 0
while (processed < MAX_BATCH_SIZE) {
  const event = await dequeueWebhook()
  if (!event) break
  
  await processWebhookEvent(event, supabase)
  await markWebhookProcessed(event.eventId)
  processed++
}
\`\`\`

### Retry Logic
- Max retries: 3
- Backoff: 2^retryCount seconds (2s, 4s, 8s)
- After max retries: moved to failed queue

## Performance Metrics

### Expected Performance

| Metric | Target | Typical |
|--------|--------|---------|
| Immediate processing rate | >95% | ~98% |
| Immediate latency | <1s | ~500ms |
| Batch latency | <60s | ~30s |
| Queue depth (normal) | <10 | ~2 |
| Failed events | <1% | ~0.1% |

### When Events Go to Queue

Events are enqueued (batch processing) when:
- Database is slow (>4s response time)
- Temporary network issues
- High concurrent load (>10 webhooks/second)
- Database maintenance window
- Supabase connection pool exhausted

## Monitoring

### Check Queue Stats
\`\`\`bash
GET /api/admin/queue-stats
\`\`\`

Response:
\`\`\`json
{
  "success": true,
  "timestamp": "2025-10-08T16:00:00.000Z",
  "queue": {
    "pending": 5,
    "processing": 1,
    "failed": 0
  }
}
\`\`\`

### Manual Worker Trigger
\`\`\`bash
POST /api/admin/trigger-worker
\`\`\`

Or use the simplified endpoint:
\`\`\`bash
GET /api/admin/process-now
\`\`\`

### Webhook Events Table
\`\`\`sql
SELECT 
  event_id, 
  event_type, 
  status, 
  processed_at,
  EXTRACT(EPOCH FROM (processed_at - created_at)) as latency_seconds
FROM webhook_events
ORDER BY processed_at DESC
LIMIT 10;
\`\`\`

Status values:
- `processing`: Event being processed immediately
- `queued`: Event enqueued for batch processing
- `processed`: Successfully completed
- `failed`: Failed after max retries

### Processing Method Tracking

Check which processing method was used:
\`\`\`sql
-- Count by processing method (check webhook endpoint logs)
SELECT 
  COUNT(*) FILTER (WHERE processed_at - created_at < interval '5 seconds') as immediate_count,
  COUNT(*) FILTER (WHERE processed_at - created_at >= interval '5 seconds') as batch_count
FROM webhook_events
WHERE status = 'processed'
  AND created_at > NOW() - interval '1 hour';
\`\`\`

## Cron Job

The worker runs every minute via Vercel Cron:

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

**Note**: With immediate processing, the worker typically finds an empty queue. It only processes events that failed immediate processing.

## Error Handling

### Automatic Retries
- Failed events are automatically retried with exponential backoff
- Max 3 retries before moving to failed queue

### Failed Events
Check failed events:
\`\`\`typescript
const redis = new Redis({ ... })
const failed = await redis.lrange('stripe_webhooks:failed', 0, -1)
\`\`\`

### Manual Reprocessing
To reprocess a failed event:
1. Remove from failed queue
2. Add back to main queue
3. Worker will pick it up on next run

## Best Practices

1. **Monitor Processing Rate**
   - Immediate processing rate should be >95%
   - If <90%, investigate database performance

2. **Check Queue Length**
   - Queue should be empty or near-empty normally
   - Alert if pending > 50 (indicates systemic issue)

3. **Review Failed Events**
   - Check failed queue daily
   - Investigate patterns in failures

4. **Database Performance**
   - Each event should process in < 2 seconds
   - If slower, optimize queries or upgrade database

5. **Idempotency**
   - Webhook events are deduplicated by `event_id`
   - Safe to reprocess events multiple times

## Troubleshooting

### Low immediate processing rate (<90%)

**Symptoms**: Many events going to queue instead of processing immediately

**Possible causes**:
- Database slow (>4s queries)
- High concurrent load
- Network issues

**Solutions**:
- Check Supabase performance metrics
- Increase database resources
- Optimize slow queries

### Events stuck in "processing"
- Check worker logs for errors
- Manually trigger worker: `POST /api/admin/trigger-worker`

### High pending count (>50)
- Worker may be failing
- Check worker logs
- Verify Redis connection
- Check database performance

### Events in failed queue
- Check error messages in failed queue items
- Common issues:
  - Database connection errors
  - Invalid order_number in metadata
  - Stripe API rate limits
  - Missing payment_method data

## Comparison: Old vs New Architecture

### Old Architecture (Queue-Only)
\`\`\`
Webhook → Queue → Worker (every minute) → Database
Latency: 30-60 seconds average
\`\`\`

### New Architecture (Hybrid)
\`\`\`
Webhook → Immediate Processing (95%) → Database (< 1s)
       └→ Queue → Worker (5%) → Database (< 60s)
Latency: < 1 second for 95% of events
\`\`\`

### Benefits of Hybrid Approach

1. **Ultra-low latency**: 95%+ of payments confirmed in < 1 second
2. **Better UX**: Customers see confirmation immediately
3. **Resilience**: Queue as fallback for edge cases
4. **Scalability**: Handles both low and high traffic
5. **Simplicity**: Most events bypass queue entirely

## Future Enhancements

### Phase 2: Adaptive Timeout
- Adjust timeout based on database performance
- Increase timeout during low-traffic periods
- Decrease during high-traffic to prevent queue buildup

### Phase 3: Advanced Monitoring
- Add metrics dashboard
- Track immediate vs batch processing rates
- Alert on processing rate drops
- Monitor database query times

### Phase 4: Multi-Region
- Deploy workers in multiple regions
- Route to nearest worker
- Reduce latency further
