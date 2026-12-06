
-- The individual attendance log generates a day per tenure and left joins
-- attendance on both columns, and the company-wide view groups by the same pair.
-- Without this the planner falls back to a sequential scan of attendance for
-- every day it generates, which grows with each employee's tenure.
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date
    ON attendance (employee_id, attendance_date);
