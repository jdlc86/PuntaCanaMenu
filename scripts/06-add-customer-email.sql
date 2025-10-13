-- Add customer_email column to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS customer_email VARCHAR(255);

-- Add comment for documentation
COMMENT ON COLUMN orders.customer_email IS 'Customer email address for Stripe receipts and notifications';

-- Create index for faster email lookups (optional but recommended)
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email) WHERE customer_email IS NOT NULL;
