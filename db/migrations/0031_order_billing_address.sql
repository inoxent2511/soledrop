-- Existing orders keep NULL; readers use their delivery address as the billing address.
ALTER TABLE orders ADD COLUMN billing_address JSON NULL AFTER shipping_address;
