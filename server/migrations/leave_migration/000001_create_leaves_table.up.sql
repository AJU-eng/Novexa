CREATE TABLE IF NOT EXISTS leaves  (
    -- The default is what lets an application insert a leave without inventing a
    -- UUID first. The live database already has it; a database built only from
    -- these migrations used to come out without it, which made every
    -- "apply for leave" insert fail on the primary key.
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id VARCHAR(50) NOT NULL,
    leave_type_id UUID NOT NULL,

    from_date DATE NOT NULL,
    to_date DATE NOT NULL,

    is_half_day BOOLEAN DEFAULT FALSE,

    status VARCHAR(20) NOT NULL CHECK (
        status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')
    ),

    reason TEXT,
    rejection_reason TEXT,

    approved_by VARCHAR(50),
    approved_at TIMESTAMP,

    rejected_at TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_leave_employee
        FOREIGN KEY (employee_id)
        REFERENCES employees(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_leave_type
        FOREIGN KEY (leave_type_id)
        REFERENCES leave_types(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_approved_by
        FOREIGN KEY (approved_by)
        REFERENCES employees(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_leave_dates
        CHECK (from_date <= to_date)
);

ALTER TABLE leaves
ADD COLUMN rejected_by VARCHAR(50);

ALTER TABLE leaves
ADD CONSTRAINT fk_rejected_by
FOREIGN KEY (rejected_by)
REFERENCES employees(id)
ON DELETE SET NULL;