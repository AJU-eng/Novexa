CREATE TABLE meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    client_id UUID NOT NULL,

    title VARCHAR(200) NOT NULL,

    meeting_type VARCHAR(30),

    meeting_date TIMESTAMP NOT NULL,

    location TEXT,

    notes TEXT,

    status VARCHAR(30),

    scheduled_by VARCHAR(50),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_meetings_client
        FOREIGN KEY (client_id)
        REFERENCES clients(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_meetings_scheduled_by
        FOREIGN KEY (scheduled_by)
        REFERENCES employees(id)
        ON DELETE SET NULL
);