-- Links a backlog item to the sprint that is working on it. NULL means the
-- item is still sitting in the unassigned backlog pool and the next sprint
-- created for its project will claim it.
ALTER TABLE product_backlog
    ADD COLUMN IF NOT EXISTS sprint_id UUID;

-- ON DELETE SET NULL rather than CASCADE: deleting a sprint should push its
-- items back into the unassigned pool, not delete the backlog with it.
ALTER TABLE product_backlog
    ADD CONSTRAINT fk_product_backlog_sprint
        FOREIGN KEY (sprint_id)
        REFERENCES sprint(id)
        ON DELETE SET NULL;

-- Creating a sprint looks for the items it can claim, and completing one looks
-- for the items it has to hand over, so both are ordered by project.
CREATE INDEX IF NOT EXISTS idx_product_backlog_sprint_id
    ON product_backlog (sprint_id);

CREATE INDEX IF NOT EXISTS idx_product_backlog_project_pool
    ON product_backlog (project_id, status)
    WHERE sprint_id IS NULL;
