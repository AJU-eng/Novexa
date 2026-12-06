CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE clients (
    id VARCHAR(50) PRIMARY KEY ,

    -- Original lead
    lead_id UUID NOT NULL UNIQUE,

    -- Legal & Billing
    pan VARCHAR(10),
    gstin VARCHAR(15) UNIQUE,
    billing_address TEXT,
    state VARCHAR(100),
    district VARCHAR(100),
    pincode VARCHAR(10),
    gst_registration_type VARCHAR(30),

    -- Contract Details
    contract_start_date DATE,
    contract_end_date DATE,
    contract_value NUMERIC(15,2),
    billing_cycle VARCHAR(30),
    payment_terms VARCHAR(50),
    renewal_date DATE,
    customer_status VARCHAR(20) DEFAULT 'active',

    -- Additional
    remarks TEXT,

    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_clients_lead
        FOREIGN KEY (lead_id)
        REFERENCES leads(id)
        ON DELETE RESTRICT
);