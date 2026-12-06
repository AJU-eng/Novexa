CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE bank_details (
    id UUID PRIMARY KEY,
    emp_id VARCHAR(50) NOT NULL,
    acc_no VARCHAR(20) NOT NULL,
    ifsc_code VARCHAR(30) NOT NULL,
    bank_name VARCHAR(40) NOT NULL,
    account_type VARCHAR(40) NOT NULL,

    CONSTRAINT fk_bank_employee
        FOREIGN KEY (emp_id)
        REFERENCES employees(id)
        ON DELETE CASCADE
);