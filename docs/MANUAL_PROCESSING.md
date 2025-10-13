# Manual Webhook Processing

## Overview

The system uses a **hybrid processing architecture** that processes most webhooks immediately (< 1 second). The queue and manual processing are primarily used as fallbacks for edge cases where immediate processing fails.

## Hybrid Processing Architecture

### Automatic Processing (Primary)

**Immediate Processing (95%+ of events)**:
- Webhooks are processed synchronously when received
- Timeout: 4 seconds
- Latency: < 1 second
- No manual intervention needed

**Batch Processing (Fallback <5% of events)**:
- Used when immediate processing fails or times out
- Events enqueued to Redis
- Worker processes every minute via cron
- Latency: 1-60 seconds

### When Manual Processing is Needed

Manual processing is rarely needed but useful for:
- **Development/Preview**: Cron jobs don't run in preview deployments
- **Testing**: Verify webhook processing works correctly
- **Debugging**: Process events immediately to see logs
- **Queue Backlog**: If many events failed immediate processing

## Manual Processing Endpoint

**Endpoint:** `GET /api/admin/process-now`

**Usage:**
\`\`\`bash
# From browser
https://your-domain.vercel.app/api/admin/process-now

# From curl
curl https://your-domain.vercel.app/api/admin/process-now
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Worker triggered successfully",
  "workerResponse": {
    "processed": 1,
    "failed": 0,
    "remaining": 0,
    "stats": {
      "pending": 0,
      "processing": 0,
      "failed": 0
    }
  }
}
\`\`\`

## Automatic Processing

### Immediate Processing (Primary)

In the webhook endpoint (`/api/webhooks/stripe`):
- Attempts to process event immediately
- Timeout: 4 seconds
- If successful: marks as "processed" and returns
- If fails: enqueues for batch processing

**Configuration:**
\`\`\`typescript
const IMMEDIATE_PROCESSING_TIMEOUT = 4000 // 4 seconds
const IMMEDIATE_PROCESSING_ENABLED = true
\`\`\`

### Batch Processing (Fallback)

In production, the cron job runs every minute automatically:
- Path: `/api/workers/process-webhooks`
- Schedule: `* * * * *` (every minute)
- Batch size: Up to 20 events per execution
- Configured in: `vercel.json`

**Note**: The queue is typically empty because most events are processed immediately.

## Monitoring

### Check Processing Status

**Queue Stats:**
\`\`\`bash
GET /api/admin/queue-stats
\`\`\`

Response shows how many events are in each state:
\`\`\`json
{
  "queue": {
    "pending": 0,    // Usually 0 with immediate processing
    "processing": 0,
    "failed": 0
  }
}
\`\`\`

**Database:**
Check `webhook_events` table for status changes:
\`\`\`sql
SELECT 
  event_id,
  event_type,
  status,
  created_at,
  processed_at,
  EXTRACT(EPOCH FROM (processed_at - created_at)) as latency_seconds
FROM webhook_events
ORDER BY created_at DESC
LIMIT 10;
\`\`\`

**Processing Method:**
- Latency < 5 seconds = Immediate processing
- Latency > 5 seconds = Batch processing

**Logs:**
Look for these messages in Vercel logs:
- `[v0] Stripe Webhook: ✅ Event processed IMMEDIATELY` - Immediate success
- `[v0] Stripe Webhook: ⚠️ Immediate processing failed` - Fallback to queue
- `[v0] Worker: Processing event` - Batch processing

## Performance Expectations

### Normal Operation

With immediate processing enabled:
- **95%+ of events**: Processed immediately (< 1s latency)
- **<5% of events**: Enqueued for batch processing
- **Queue depth**: Usually 0-2 events
- **Manual intervention**: Rarely needed

### When to Investigate

Alert if:
- Queue depth > 50 (indicates systemic issue)
- Immediate processing rate < 90%
- Failed events > 1%

## Troubleshooting

### Most Events Going to Queue

**Symptoms**: Queue depth growing, most events not processed immediately

**Possible causes**:
- Database performance issues (queries >4s)
- High concurrent load
- Network connectivity problems

**Solutions**:
1. Check Supabase performance metrics
2. Review slow query logs
3. Consider database upgrade
4. Increase `IMMEDIATE_PROCESSING_TIMEOUT` if needed

### Events Stuck in Queue

**Symptoms**: Events in "queued" status for >5 minutes

**Solutions**:
1. Check if cron job is running (production only)
2. Manually trigger: `GET /api/admin/process-now`
3. Check worker logs for errors
4. Verify Redis connection

### High Latency

**Symptoms**: Events taking >10 seconds to process

**Solutions**:
1. Check if immediate processing is enabled
2. Review database query performance
3. Check for network issues
4. Monitor Supabase connection pool

## Development vs Production

### Development/Preview
- Immediate processing: ✅ Works
- Cron jobs: ❌ Don't run
- Manual processing: ✅ Use `/api/admin/process-now`

### Production
- Immediate processing: ✅ Works (primary)
- Cron jobs: ✅ Run automatically (fallback)
- Manual processing: ✅ Available but rarely needed

## Configuration

### Enable/Disable Immediate Processing

In `/api/webhooks/stripe/route.ts`:
\`\`\`typescript
const IMMEDIATE_PROCESSING_ENABLED = true  // Set to false to use queue-only
\`\`\`

**When to disable**:
- Testing queue system specifically
- Debugging worker logic
- Simulating high-load scenarios

**Note**: Disabling immediate processing increases latency from <1s to 30-60s.

### Adjust Timeout

\`\`\`typescript
const IMMEDIATE_PROCESSING_TIMEOUT = 4000  // Increase if database is slow
\`\`\`

**Recommendations**:
- Fast database: 3000ms
- Normal: 4000ms (default)
- Slow database: 5000ms
- Very slow: Consider queue-only mode

## Best Practices

1. **Monitor immediate processing rate**: Should be >95%
2. **Keep queue empty**: Normal state with immediate processing
3. **Check failed events daily**: Review patterns
4. **Use manual processing sparingly**: System should be self-healing
5. **Alert on queue depth**: >50 indicates problem

---
