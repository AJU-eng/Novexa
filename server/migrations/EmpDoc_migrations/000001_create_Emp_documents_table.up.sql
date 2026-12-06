CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE employee_documents (
    id UUID PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    document_type VARCHAR(50),
    file_url TEXT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_employee
        FOREIGN KEY (employee_id)
        REFERENCES employees(id)
        ON DELETE CASCADE
);