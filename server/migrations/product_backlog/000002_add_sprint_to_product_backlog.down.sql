DROP INDEX IF EXISTS idx_product_backlog_project_pool;

DROP INDEX IF EXISTS idx_product_backlog_sprint_id;

ALTER TABLE product_backlog
    DROP CONSTRAINT IF EXISTS fk_product_backlog_sprint;

ALTER TABLE product_backlog
    DROP COLUMN IF EXISTS sprint_id;
