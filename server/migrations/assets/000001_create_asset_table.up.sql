CREATE EXTENSION IF NOT EXISTS pgcrypto;


CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    category_id UUID NOT NULL REFERENCES asset_categories(id),

    brand VARCHAR(100),
    model VARCHAR(100),
    warranty_expiry DATE,
    asset_code VARCHAR(50) UNIQUE,

    asset_name VARCHAR(100),

    serial_number VARCHAR(100),

    purchase_date DATE,

    purchase_cost DECIMAL(12,2),

    status VARCHAR(30),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);