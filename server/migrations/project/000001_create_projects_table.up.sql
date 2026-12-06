CREATE TABLE project (
    id VARCHAR(20) PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    description TEXT,

    client_id VARCHAR(50),

    start_date DATE NOT NULL,

    expected_deadline DATE,

    actual_completion DATE,

    status VARCHAR(20) NOT NULL,

    budget DECIMAL(10,2) NOT NULL DEFAULT 0,

    priority VARCHAR(20),

    progress INT DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_project_client
        FOREIGN KEY (client_id)
        REFERENCES clients(id),

    CONSTRAINT project_progress_check
        CHECK (progress >= 0 AND progress <= 100),

    CONSTRAINT project_budget_check
        CHECK (budget >= 0)
);