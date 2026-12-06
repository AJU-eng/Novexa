CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE employees (
    id VARCHAR(50) PRIMARY KEY,
    photo TEXT NOT NULL,
    first_name VARCHAR(30) NOT NULL,
    middle_name VARCHAR(30),
    last_name VARCHAR(30) NOT NULL,
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    designation UUID NOT NULL,
    department UUID NOT NULL,
    salary TEXT,
    address_line1 VARCHAR(100) NOT NULL,
    address_line2 VARCHAR(100),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    country VARCHAR(100) DEFAULT 'India',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_designation
        FOREIGN KEY (designation)
        REFERENCES designations(id),

    CONSTRAINT fk_department
        FOREIGN KEY (department)
        REFERENCES departments(id)
);