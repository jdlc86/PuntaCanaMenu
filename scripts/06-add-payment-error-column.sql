-- Add error_message column to payments table to track payment failures
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS error_message TEXT;

-- Add comment
COMMENT ON COLUMN payments.error_message IS 'Error message or failure reason when payment fails (e.g., insufficient_funds, card_declined)';
