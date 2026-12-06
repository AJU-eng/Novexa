DROP TRIGGER IF EXISTS trg_leaves_updated_at ON leaves;

ALTER TABLE leaves
DROP COLUMN IF EXISTS rejected_at;

-- The default is left in place on purpose: dropping it would put this database
-- back into the state where applying for a leave fails on the primary key.
