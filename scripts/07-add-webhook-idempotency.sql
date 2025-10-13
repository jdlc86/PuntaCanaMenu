-- Create webhook_events table for idempotency
CREATE TABLE IF NOT EXISTS webhook_events (
  id BIGSERIAL PRIMARY KEY,
  event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  payment_intent_id TEXT,
  status TEXT DEFAULT 'processed'
);

-- Add error_message column to payments table (used in webhook but missing)
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS error_message TEXT;

-- Create indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_webhook_events_event_id ON webhook_events(event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_payment_intent_id ON webhook_events(payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_processed_at ON webhook_events(processed_at);

-- Add comments
COMMENT ON TABLE webhook_events IS 'Tracks processed Stripe webhook events for idempotency';
COMMENT ON COLUMN webhook_events.event_id IS 'Stripe event ID to prevent duplicate processing';
COMMENT ON COLUMN payments.error_message IS 'Error message from failed payment attempts';
