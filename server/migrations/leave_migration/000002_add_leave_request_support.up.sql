-- Re-applies the parts of the leave table that the live database already has but
-- that a database built purely from 000001 used to miss. Every statement is
-- idempotent, so this is safe to run against either shape.
--
-- 1. A server-generated id, so applying for leave does not have to invent a UUID.
ALTER TABLE leaves
ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- 2. When a rejection happened. approved_at existed but its rejection twin did
--    not, so the employee's own list had no way to say when HR decided.
ALTER TABLE leaves
ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMP;

-- 3. Keep updated_at honest. Nothing wrote it, so the "rejected this month"
--    figure on the HR dashboard was really counting when the leave was filed.
--    leave_types already defines this function, and CREATE OR REPLACE lets a
--    fresh install pick it up too.
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_leaves_updated_at ON leaves;

CREATE TRIGGER trg_leaves_updated_at
BEFORE UPDATE ON leaves
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
