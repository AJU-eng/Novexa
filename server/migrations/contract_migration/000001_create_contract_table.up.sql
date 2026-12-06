CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    client_id UUID NOT NULL,

    contract_no VARCHAR(50) UNIQUE NOT NULL,

    title VARCHAR(200) NOT NULL,
    description TEXT,

    start_date DATE NOT NULL,
    end_date DATE,

    amount NUMERIC(12,2),

    status VARCHAR(30) NOT NULL CHECK (
        status IN (
            'DRAFT',
            'PENDING_APPROVAL',
            'APPROVED',
            'ACTIVE',
            'EXPIRED',
            'TERMINATED',
            'REJECTED'
        )
    ),

    document_url TEXT,

    signed_date DATE,

    approved_by VARCHAR(50),
    approved_at TIMESTAMP,

    created_by VARCHAR(50),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_contract_client
        FOREIGN KEY (client_id)
        REFERENCES clients(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_contract_approved_by
        FOREIGN KEY (approved_by)
        REFERENCES employees(id)
        ON DELETE SET NULL,

    CONSTRAINT fk_contract_created_by
        FOREIGN KEY (created_by)
        REFERENCES employees(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_contract_dates
        CHECK (
            end_date IS NULL
            OR end_date >= start_date
        ),

    CONSTRAINT chk_contract_amount
        CHECK (
            amount IS NULL
            OR amount >= 0
        )
);