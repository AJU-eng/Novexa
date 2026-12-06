-- The people working on a sprint. A sprint is a slice of a project, so its team
-- is kept to employees who are already on that project: project_members is the
-- wider pool and sprint_members is a subset of it, enforced by the service
-- rather than here, so a clear error can name the project that is missing.
--
-- The employee foreign key is ON DELETE CASCADE, so removing an employee clears
-- them from every sprint they were on, and sprint_id cascades so deleting a
-- sprint takes its team with it.
CREATE TABLE sprint_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    sprint_id UUID NOT NULL,

    employee_id VARCHAR(50) NOT NULL,

    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_sprint_members_sprint
        FOREIGN KEY (sprint_id)
        REFERENCES sprint(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_sprint_members_employee
        FOREIGN KEY (employee_id)
        REFERENCES employees(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_sprint_employee
        UNIQUE (sprint_id, employee_id)
);

-- The unique constraint already covers looking a sprint's team up. This covers
-- the other direction: finding every sprint one employee is working.
CREATE INDEX idx_sprint_members_employee
    ON sprint_members (employee_id);
