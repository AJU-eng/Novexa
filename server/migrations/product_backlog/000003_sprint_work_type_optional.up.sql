-- A sprint is a numbered container of backlog items, the way a Jira sprint is.
-- The work type describes a single item, not a sprint, and a sprint legitimately
-- holds items of several types, so the column is no longer required. Where it
-- is set it is only a label for what the sprint is focused on: it is never used
-- to decide which items a sprint may hold.
--
-- The foreign key is kept, so a value that is present still has to be a real work
-- type.
ALTER TABLE sprint
    ALTER COLUMN work_type DROP NOT NULL;
