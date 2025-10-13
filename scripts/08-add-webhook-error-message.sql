-- Add error_message column to webhook_events table
ALTER TABLE webhook_events 
ADD COLUMN IF NOT EXISTS error_message TEXT;

-- Add index for failed webhooks
CREATE INDEX IF NOT EXISTS idx_webhook_events_status ON webhook_events(status);

-- Add comment
COMMENT ON COLUMN webhook_events.error_message IS 'Error message from failed webhook processing';
