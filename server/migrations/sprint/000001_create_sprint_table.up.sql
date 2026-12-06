CREATE TABLE sprint (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    sprint_number INT NOT NULL,

    project_id VARCHAR(20) NOT NULL,

    work_type UUID NOT NULL,

    name VARCHAR(100),

    priority VARCHAR(20),

    start_date DATE,

    end_date DATE,

    status VARCHAR(20),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_sprint_project
        FOREIGN KEY (project_id)
        REFERENCES project(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_sprint_work_type
        FOREIGN KEY (work_type)
        REFERENCES work_type(id),

    CONSTRAINT sprint_number_positive
        CHECK (sprint_number > 0),

    CONSTRAINT unique_project_sprint
        UNIQUE (project_id, sprint_number)
);