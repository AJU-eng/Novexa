CREATE TABLE product_backlog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_id VARCHAR(20) NOT NULL,

    work_type UUID NOT NULL,

    title VARCHAR(200),

    status VARCHAR(20),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_product_backlog_project
        FOREIGN KEY (project_id)
        REFERENCES project(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_product_backlog_work_type
        FOREIGN KEY (work_type)
        REFERENCES work_type(id)
);