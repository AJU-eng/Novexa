CREATE TABLE emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    emp_id varchar(50) NOT NULL,

    emg_contact_name VARCHAR(100) NOT NULL,
    emg_contact_number VARCHAR(15) NOT NULL,
    alternate_phone_no VARCHAR(15),

    blood_group VARCHAR(5) NOT NULL,
    nationality VARCHAR(50) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_emergency_contact_employee
        FOREIGN KEY (emp_id)
        REFERENCES employees(id)
        ON DELETE CASCADE
);