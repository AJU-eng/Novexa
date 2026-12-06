-- Restoring NOT NULL needs a value for every row, so sprints that were left
-- without a label are given the first available work type. This fails if the
-- work_type table is empty, which is the honest outcome: there is no value to
-- backfill with.
UPDATE sprint
SET work_type = (SELECT id FROM work_type ORDER BY id LIMIT 1)
WHERE work_type IS NULL;

ALTER TABLE sprint
    ALTER COLUMN work_type SET NOT NULL;
