-- Add order_type column to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS order_type TEXT CHECK (order_type IN ('R', 'O', 'C')) DEFAULT 'R';

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_order_type ON orders(order_type);

-- Add comment
COMMENT ON COLUMN orders.order_type IS 'Order type: R (Restaurant), O (Online), C (Call Center)';
