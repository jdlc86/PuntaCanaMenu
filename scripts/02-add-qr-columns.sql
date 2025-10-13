-- Add QR-related columns to tables table
-- This migration adds support for QR code authentication with high-entropy qrID

-- Add qr_id column (128-bit high entropy identifier)
ALTER TABLE tables 
ADD COLUMN IF NOT EXISTS qr_id VARCHAR(64) UNIQUE;

-- Add status column (available, occupied, reserved, inactive)
ALTER TABLE tables 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved', 'inactive'));

-- Create index on qr_id for fast lookups
CREATE INDEX IF NOT EXISTS idx_tables_qr_id ON tables(qr_id);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_tables_status ON tables(status);

-- Add comments to explain columns
COMMENT ON COLUMN tables.qr_id IS '128-bit high-entropy unique identifier for QR code authentication';
COMMENT ON COLUMN tables.status IS 'Table status: available, occupied, reserved, inactive';
COMMENT ON COLUMN tables.table_number IS 'Table identifier. Special values: "Mesa: ONLINE" (order_type=O), "Mesa: CAMARERO" (order_type=C), others (order_type=R)';
