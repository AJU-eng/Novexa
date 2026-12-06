-- The table is dropped whole rather than unwound column by column: the two
-- columns added by the ALTERs at the end of the up migration belong to it, and
-- the previous version of this file re-ran an ADD COLUMN and then left a bare
-- CONSTRAINT fragment behind, which is not valid SQL.
DROP TABLE IF EXISTS leaves CASCADE;
