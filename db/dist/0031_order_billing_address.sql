
-- 0031_order_billing_address.sql / SHA256 19641fba099ca1d922806d485fa7a3ffc1459d3e8d000372e4571934086b7c56
-- Existing orders keep NULL; readers use their delivery address as the billing address.
ALTER TABLE orders ADD COLUMN billing_address JSON NULL AFTER shipping_address;

INSERT INTO schema_migrations (name, checksum) VALUES ('0031_order_billing_address.sql', '19641fba099ca1d922806d485fa7a3ffc1459d3e8d000372e4571934086b7c56') ON DUPLICATE KEY UPDATE checksum = IF(checksum = VALUES(checksum), checksum, NULL);
