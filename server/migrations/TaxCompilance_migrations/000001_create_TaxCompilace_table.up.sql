CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE tax_compliance (
    id UUID PRIMARY KEY,
    emp_id VARCHAR(50) UNIQUE NOT NULL,
    uan_no VARCHAR(12),
    esic_no VARCHAR(30),

    CONSTRAINT fk_tax_employee
        FOREIGN KEY (emp_id)
        REFERENCES employees(id)
        ON DELETE CASCADE
);