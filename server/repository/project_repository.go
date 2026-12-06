package repository

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"math/big"
	"myapp/entities"
	"strings"
)

type PostgresProjectRepo struct {
	db *sql.DB
}

func NewProjectRepository(db *sql.DB) *PostgresProjectRepo {
	return &PostgresProjectRepo{
		db: db,
	}
}

// nullIfEmpty maps a blank form field to SQL NULL. The project form leaves its
// optional inputs empty, and Postgres cannot cast an empty string to date, so
// expected_deadline / actual_completion have to arrive as NULL rather than "".
func nullIfEmpty(value string) interface{} {
	if strings.TrimSpace(value) == "" {
		return nil
	}

	return strings.TrimSpace(value)
}

// placeholders builds "$1,$2,..." style parameter lists for the small IN /
// VALUES clauses the project member queries need.
func placeholders(start int, count int) string {
	parts := make([]string, 0, count)

	for index := start; index < start+count; index++ {
		parts = append(parts, fmt.Sprintf("$%d", index))
	}

	return strings.Join(parts, ", ")
}

// dedupe drops empty values and repeated ids while keeping the original order.
func dedupe(values []string) []string {
	seen := make(map[string]bool, len(values))
	unique := make([]string, 0, len(values))

	for _, value := range values {
		if value == "" || seen[value] {
			continue
		}

		seen[value] = true

		unique = append(unique, value)
	}

	return unique
}

type ProjectRepository interface {
	GenerateProjectID(ctx context.Context, tx *sql.Tx) (string, error)
	Create(ctx context.Context, tx *sql.Tx, project entities.Project) (string, error)
	DisplayProject(ctx context.Context) ([]entities.DisplayProject, error)
	Update(ctx context.Context, project entities.Project) error
	Delete(ctx context.Context, id string) error
	Members(ctx context.Context, tx *sql.Tx, project_members entities.ProjectMembers) error
	ProjectExists(ctx context.Context, projectID string) (bool, error)
	MissingEmployeeIDs(ctx context.Context, employeeIDs []string) ([]string, error)
	AddMembers(ctx context.Context, projectID string, employeeIDs []string) (int, error)
	GetProjectMembers(ctx context.Context, projectID string) ([]entities.ProjectMember, error)
	RemoveMember(ctx context.Context, projectID string, employeeID string) error
	CreateWorkType(ctx context.Context, workType entities.WorkType) error
	GetByID(ctx context.Context, id string) (entities.WorkType, error)
	GetAll(ctx context.Context) ([]entities.WorkType, error)
	UpdateWorkType(ctx context.Context, workType entities.WorkType) error
	DeleteWorkType(ctx context.Context, id string) error
	IsWorkTypeInUse(ctx context.Context, id string) (bool, error)
	CreateBackLog(ctx context.Context, backlog entities.ProductBacklog) error
	GetBacklogByID(ctx context.Context, id string) (*entities.ProductBacklog, error)
	GetAllBackLog(ctx context.Context) ([]entities.ProductBacklog, error)
	UpdateBacklog(ctx context.Context, backlog entities.ProductBacklog) error
	UpdateBacklogStatus(ctx context.Context, id string, status string) error
	BacklogIDsOutsideProject(ctx context.Context, backlogIDs []string, projectID string) ([]string, error)
	MoveBacklogsToSprint(ctx context.Context, backlogIDs []string, sprintID string) (int, error)
	DeleteBackLog(ctx context.Context, id string) error
	BacklogIDsWithoutSprint(ctx context.Context, projectID string) (int, error)
	NextSprintNumber(ctx context.Context, projectID string) (int, error)
	NextSprintNumberTx(ctx context.Context, tx *sql.Tx, projectID string) (int, error)
	CreateSprint(ctx context.Context, tx *sql.Tx, sprint entities.Sprint) (string, error)
	GetSprintByID(ctx context.Context, id string) (*entities.Sprint, error)
	GetAllSprints(ctx context.Context) ([]entities.Sprint, error)
	GetSprintsForEmployee(ctx context.Context, employeeID string) ([]entities.Sprint, error)
	UpdateSprint(ctx context.Context, sprint entities.Sprint) error
	DeleteSprint(ctx context.Context, id string) error
	WorkTypeUsage(ctx context.Context) (map[string]int, error)
	ClaimUnassignedBacklog(ctx context.Context, tx *sql.Tx, projectID string, sprintID string) (int, error)
	UnfinishedBacklogCount(ctx context.Context, tx *sql.Tx, sprintID string) (int, error)
	NextPlannedSprint(ctx context.Context, tx *sql.Tx, projectID string) (*entities.Sprint, error)
	MoveUnfinishedBacklog(ctx context.Context, tx *sql.Tx, fromSprintID string, toSprintID string) (int, error)
	UpdateSprintTx(ctx context.Context, tx *sql.Tx, sprint entities.Sprint) error
	SprintItemCounts(ctx context.Context) (map[string]map[string]int, error)
	SprintWorkTypeBreakdown(ctx context.Context, sprintID string) ([]entities.SprintWorkTypeCount, error)
	SprintOwnsProject(ctx context.Context, sprintID string, projectID string) (bool, error)
	SprintExists(ctx context.Context, sprintID string) (bool, error)
	GetSprintMembers(ctx context.Context, sprintID string) ([]entities.SprintMember, error)
	AddSprintMembers(ctx context.Context, sprintID string, employeeIDs []string) (int, error)
	RemoveSprintMember(ctx context.Context, sprintID string, employeeID string) error
	MissingProjectMemberIDs(ctx context.Context, projectID string, employeeIDs []string) ([]string, error)
}

func (project_TB *PostgresProjectRepo) GenerateProjectID(
	ctx context.Context,
	tx *sql.Tx,
) (string, error) {

	for {
		max := big.NewInt(10000)

		n, err := rand.Int(rand.Reader, max)
		if err != nil {
			return "", err
		}

		projectID := fmt.Sprintf("PRJ-%04d", n.Int64())

		var exists bool

		query := `
			SELECT EXISTS (
				SELECT 1
				FROM project
				WHERE id = $1
			)
		`

		err = tx.QueryRowContext(
			ctx,
			query,
			projectID,
		).Scan(&exists)

		if err != nil {
			return "", err
		}

		if !exists {
			return projectID, nil
		}
	}
}

func (project_TB *PostgresProjectRepo) Create(ctx context.Context, tx *sql.Tx, project entities.Project) (string, error) {
	query := `insert into project(id,name,
	description,
	client_id,
	start_date,
	expected_deadline,
	actual_completion,
	status,
	budget,
	priority,
	progress) values(
	$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`

	row := tx.QueryRowContext(ctx, query, project.ID,
		project.Name,
		nullIfEmpty(project.Description),
		nullIfEmpty(project.ClientID),
		project.StartDate,
		nullIfEmpty(project.ExpectedDeadLine),
		nullIfEmpty(project.ActualCompletion),
		project.Status,
		project.Budget,
		nullIfEmpty(project.Priority),
		project.Progress)

	type ReturnId struct {
		Id string `json:"id"`
	}

	var return_id ReturnId

	err := row.Scan(&return_id.Id)

	if err != nil {
		return "", err
	}

	return return_id.Id, nil
}

func (project_TB *PostgresProjectRepo) Update(ctx context.Context, project entities.Project) error {

	query := `
		UPDATE project
		SET
			name = $1,
			description = $2,
			client_id = $3,
			start_date = $4,
			expected_deadline = $5,
			actual_completion = $6,
			status = $7,
			budget = $8,
			priority = $9,
			progress = $10,
			updated_at = CURRENT_TIMESTAMP
		WHERE id = $11
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		project.Name,
		nullIfEmpty(project.Description),
		nullIfEmpty(project.ClientID),
		project.StartDate,
		nullIfEmpty(project.ExpectedDeadLine),
		nullIfEmpty(project.ActualCompletion),
		project.Status,
		project.Budget,
		nullIfEmpty(project.Priority),
		project.Progress,
		project.ID,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf("project with id %s not found", project.ID)
	}

	return nil
}

func (project_TB *PostgresProjectRepo) Delete(ctx context.Context, id string) error {

	query := `
		DELETE FROM project
		WHERE id = $1
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		id,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf("project with id %s not found", id)
	}

	return nil
}

func (project_TB *PostgresProjectRepo) DisplayProject(ctx context.Context) ([]entities.DisplayProject, error) {
	// Dates are selected as text and the member list as a JSON document on
	// purpose. The pgx stdlib driver hands DATE columns back as time.Time and
	// text[] as a string, neither of which database/sql can scan into the
	// string / []string fields on entities.DisplayProject.
	query := `SELECT
    p.id,
    p.name,
    p.client_id,
    to_char(p.start_date, 'YYYY-MM-DD'),
    COALESCE(to_char(p.expected_deadline, 'YYYY-MM-DD'), ''),
    p.status,
    p.priority,
    COALESCE(
        (
            SELECT json_agg(m.first_name ORDER BY m.first_name)
            FROM project_members pm
            JOIN employees m
                ON m.id = pm.employee_id
            WHERE pm.project_id = p.id
        ),
        '[]'::json
    )::TEXT AS employees
FROM project p
ORDER BY p.created_at DESC;`

	rows, err := project_TB.db.QueryContext(ctx, query)

	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var projects []entities.DisplayProject

	for rows.Next() {
		var project entities.DisplayProject
		var employeesJSON string

		err := rows.Scan(
			&project.ID,
			&project.Name,
			&project.ClientID,
			&project.StartDate,
			&project.ExpectedDeadLine,
			&project.Status,
			&project.Priority,
			&employeesJSON,
		)

		if err != nil {
			return nil, err
		}

		project.EmployeeNames = []string{}

		if err := json.Unmarshal(
			[]byte(employeesJSON),
			&project.EmployeeNames,
		); err != nil {
			return nil, err
		}

		projects = append(projects, project)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return projects, nil
}

func (project_TB *PostgresProjectRepo) Members(ctx context.Context, tx *sql.Tx, project_members entities.ProjectMembers) error {
	query := `insert into project_members(project_id,employee_id,assigned_at) values($1,$2,CURRENT_TIMESTAMP)`

	_, err := tx.ExecContext(ctx, query, project_members.ProjectID, project_members.EmpID)

	if err != nil {
		return err
	}

	return nil
}

func (project_TB *PostgresProjectRepo) ProjectExists(
	ctx context.Context,
	projectID string,
) (bool, error) {

	query := `SELECT EXISTS (SELECT 1 FROM project WHERE id = $1)`

	var exists bool

	err := project_TB.db.QueryRowContext(
		ctx,
		query,
		projectID,
	).Scan(&exists)

	if err != nil {
		return false, err
	}

	return exists, nil
}

// MissingEmployeeIDs returns the subset of employeeIDs that has no row in
// employees, so the service can reject a bad assignment before any write.
func (project_TB *PostgresProjectRepo) MissingEmployeeIDs(
	ctx context.Context,
	employeeIDs []string,
) ([]string, error) {

	unique := dedupe(employeeIDs)

	if len(unique) == 0 {
		return []string{}, nil
	}

	args := make([]interface{}, 0, len(unique))
	for _, id := range unique {
		args = append(args, id)
	}

	query := fmt.Sprintf(
		`SELECT id FROM employees WHERE id IN (%s)`,
		placeholders(1, len(unique)),
	)

	rows, err := project_TB.db.QueryContext(ctx, query, args...)

	if err != nil {
		return nil, err
	}
	defer rows.Close()

	found := map[string]bool{}

	for rows.Next() {
		var id string

		if err := rows.Scan(&id); err != nil {
			return nil, err
		}

		found[id] = true
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	missing := []string{}

	for _, id := range unique {
		if !found[id] {
			missing = append(missing, id)
		}
	}

	return missing, nil
}

// AddMembers assigns every employee in employeeIDs to the project in a single
// statement and skips the ones already on the team, so the call is idempotent.
// It returns how many assignments were actually created.
func (project_TB *PostgresProjectRepo) AddMembers(
	ctx context.Context,
	projectID string,
	employeeIDs []string,
) (int, error) {

	unique := dedupe(employeeIDs)

	if len(unique) == 0 {
		return 0, nil
	}

	values := make([]string, 0, len(unique))
	args := []interface{}{projectID}

	for index, id := range unique {
		args = append(args, id)

		values = append(
			values,
			fmt.Sprintf("($%d::VARCHAR)", index+2),
		)
	}

	query := fmt.Sprintf(`
		INSERT INTO project_members (project_id, employee_id, assigned_at)
		SELECT $1::VARCHAR, employee_id, CURRENT_TIMESTAMP
		FROM (VALUES %s) AS requested(employee_id)
		ON CONFLICT (project_id, employee_id) DO NOTHING
	`, strings.Join(values, ", "))

	result, err := project_TB.db.ExecContext(ctx, query, args...)

	if err != nil {
		return 0, err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return 0, err
	}

	return int(rowsAffected), nil
}

func (project_TB *PostgresProjectRepo) GetProjectMembers(
	ctx context.Context,
	projectID string,
) ([]entities.ProjectMember, error) {

	query := `
		SELECT
			pm.project_id,
			pm.employee_id,
			TRIM(CONCAT_WS(' ', e.first_name, e.middle_name, e.last_name)),
			COALESCE(e.email, ''),
			COALESCE(e.phone_number, ''),
			COALESCE(e.photo, ''),
			COALESCE(dep.name, ''),
			COALESCE(des.name, ''),
			pm.assigned_at
		FROM project_members pm
		JOIN employees e
			ON e.id = pm.employee_id
		LEFT JOIN departments dep
			ON dep.id = e.department
		LEFT JOIN designations des
			ON des.id = e.designation
		WHERE pm.project_id = $1
		ORDER BY e.first_name ASC, e.last_name ASC
	`

	rows, err := project_TB.db.QueryContext(ctx, query, projectID)

	if err != nil {
		return nil, err
	}
	defer rows.Close()

	members := []entities.ProjectMember{}

	for rows.Next() {
		var member entities.ProjectMember

		err := rows.Scan(
			&member.ProjectID,
			&member.EmployeeID,
			&member.Name,
			&member.Email,
			&member.PhoneNumber,
			&member.Photo,
			&member.Department,
			&member.Designation,
			&member.AssignedAt,
		)

		if err != nil {
			return nil, err
		}

		members = append(members, member)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return members, nil
}

func (project_TB *PostgresProjectRepo) RemoveMember(
	ctx context.Context,
	projectID string,
	employeeID string,
) error {

	query := `
		DELETE FROM project_members
		WHERE project_id = $1 AND employee_id = $2
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		projectID,
		employeeID,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"employee %s is not assigned to project %s",
			employeeID,
			projectID,
		)
	}

	return nil
}

func (project_TB *PostgresProjectRepo) CreateWorkType(ctx context.Context, workType entities.WorkType) error {

	query := `
		INSERT INTO work_type (	name)VALUES ($1)
	`

	_, err := project_TB.db.ExecContext(
		ctx,
		query,
		workType.Name,
	)

	if err != nil {
		return err
	}

	return nil
}

func (project_TB *PostgresProjectRepo) GetByID(ctx context.Context, id string) (entities.WorkType, error) {

	query := `
		SELECT
			id,
			name
		FROM work_type
		WHERE id = $1
	`

	var workType entities.WorkType

	err := project_TB.db.QueryRowContext(
		ctx,
		query,
		id,
	).Scan(
		&workType.ID,
		&workType.Name,
	)

	if err != nil {
		return entities.WorkType{}, err
	}

	return workType, nil
}

func (project_TB *PostgresProjectRepo) GetAll(ctx context.Context) ([]entities.WorkType, error) {

	query := `
		SELECT
			id,
			name
		FROM work_type
		ORDER BY name ASC
	`

	rows, err := project_TB.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var workTypes []entities.WorkType

	for rows.Next() {

		var workType entities.WorkType

		err := rows.Scan(
			&workType.ID,
			&workType.Name,
		)

		if err != nil {
			return nil, err
		}

		workTypes = append(workTypes, workType)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return workTypes, nil
}

func (project_TB *PostgresProjectRepo) UpdateWorkType(ctx context.Context, workType entities.WorkType) error {

	query := `
		UPDATE work_type
		SET name = $1
		WHERE id = $2
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		workType.Name,
		workType.ID,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"work type with id %s not found",
			workType.ID,
		)
	}

	return nil
}

func (project_TB *PostgresProjectRepo) DeleteWorkType(ctx context.Context, id string) error {

	query := `
		DELETE FROM work_type
		WHERE id = $1
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		id,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"work type with id %s not found",
			id,
		)
	}

	return nil
}

// IsWorkTypeInUse reports whether anything still points at the work type.
// Neither product_backlog.work_type nor sprint.work_type has an ON DELETE, so
// deleting an assigned work type would fail on the foreign key instead of on a
// deliberate check.
func (project_TB *PostgresProjectRepo) IsWorkTypeInUse(
	ctx context.Context,
	id string,
) (bool, error) {

	query := `
		SELECT
			EXISTS (
				SELECT 1
				FROM product_backlog
				WHERE work_type = $1
			)
			OR EXISTS (
				SELECT 1
				FROM sprint
				WHERE work_type = $1
			)
	`

	var inUse bool

	err := project_TB.db.QueryRowContext(
		ctx,
		query,
		id,
	).Scan(&inUse)

	if err != nil {
		return false, err
	}

	return inUse, nil
}
func (project_TB *PostgresProjectRepo) CreateBackLog(ctx context.Context, backlog entities.ProductBacklog) error {

	query := `
		INSERT INTO product_backlog (
			project_id,
			work_type,
			sprint_id,
			title,
			status
		)
		VALUES ($1, $2, $3, $4, $5)
	`

	_, err := project_TB.db.ExecContext(
		ctx,
		query,
		backlog.ProjectID,
		backlog.WorkType,
		nullIfEmpty(backlog.SprintID),
		backlog.Title,
		backlog.Status,
	)

	return err
}

// backlogColumns reads a backlog item together with the sprint working on it.
// The sprint join is a LEFT JOIN because most items sit unassigned, and
// sprint_number is COALESCEd to 0 so it scans into a plain int; the client
// treats 0 as "not in a sprint".
const backlogColumns = `
	b.id,
	b.project_id,
	b.work_type,
	COALESCE(b.sprint_id::TEXT, ''),
	COALESCE(s.sprint_number, 0),
	COALESCE(b.title, ''),
	COALESCE(b.status, ''),
	b.created_at,
	b.updated_at
`

func (project_TB *PostgresProjectRepo) GetBacklogByID(ctx context.Context, id string) (*entities.ProductBacklog, error) {

	query := `SELECT ` + backlogColumns + `
		FROM product_backlog AS b
		LEFT JOIN sprint AS s ON s.id = b.sprint_id
		WHERE b.id = $1
	`

	backlog, err := scanBacklog(
		project_TB.db.QueryRowContext(ctx, query, id),
	)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf(
				"product backlog with id %s not found",
				id,
			)
		}

		return nil, err
	}

	return backlog, nil
}

func (project_TB *PostgresProjectRepo) GetAllBackLog(ctx context.Context) ([]entities.ProductBacklog, error) {

	query := `SELECT ` + backlogColumns + `
		FROM product_backlog AS b
		LEFT JOIN sprint AS s ON s.id = b.sprint_id
		ORDER BY b.created_at DESC
	`

	rows, err := project_TB.db.QueryContext(ctx, query)

	if err != nil {
		return nil, err
	}
	defer rows.Close()

	backlogs := []entities.ProductBacklog{}

	for rows.Next() {
		backlog, err := scanBacklog(rows)

		if err != nil {
			return nil, err
		}

		backlogs = append(backlogs, *backlog)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return backlogs, nil
}

func (project_TB *PostgresProjectRepo) UpdateBacklog(ctx context.Context, backlog entities.ProductBacklog) error {

	query := `
		UPDATE product_backlog
		SET
			project_id = $1,
			work_type = $2,
			sprint_id = $3,
			title = $4,
			status = $5,
			updated_at = CURRENT_TIMESTAMP
		WHERE id = $6
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		backlog.ProjectID,
		backlog.WorkType,
		nullIfEmpty(backlog.SprintID),
		backlog.Title,
		backlog.Status,
		backlog.ID,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"product backlog with id %s not found",
			backlog.ID,
		)
	}

	return nil
}

// UpdateBacklogStatus moves one backlog item to another status and nothing
// else. The board drags a card between columns, and a drag must not be able to
// change the item's project, work type, sprint or title on the way, so this
// writes a single column instead of the whole row.
func (project_TB *PostgresProjectRepo) UpdateBacklogStatus(
	ctx context.Context,
	id string,
	status string,
) error {

	query := `
		UPDATE product_backlog
		SET
			status = $1,
			updated_at = CURRENT_TIMESTAMP
		WHERE id = $2
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		status,
		id,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"product backlog with id %s not found",
			id,
		)
	}

	return nil
}

// BacklogIDsOutsideProject returns which of the given items are missing from the
// table or do not belong to projectID. Selecting tasks in the backlog is a bulk
// action, and a sprint only ever holds its own project's work, so the service
// needs to know exactly which selections are not moveable before it moves any
// of them. Reporting them beats silently skipping them, which would leave the
// user thinking a whole selection had been filed.
func (project_TB *PostgresProjectRepo) BacklogIDsOutsideProject(
	ctx context.Context,
	backlogIDs []string,
	projectID string,
) ([]string, error) {

	unique := dedupe(backlogIDs)

	if len(unique) == 0 {
		return nil, nil
	}

	values := make([]string, 0, len(unique))
	args := []interface{}{projectID}

	// Backlog ids are UUIDs, so these placeholders are cast to UUID. The
	// employee's readable code elsewhere in this file is a VARCHAR, and copying
	// that cast here would reject every real id.
	for index, id := range unique {
		args = append(args, id)

		values = append(
			values,
			fmt.Sprintf("($%d::UUID)", index+2),
		)
	}

	query := fmt.Sprintf(`
		SELECT requested.id
		FROM (VALUES %s) AS requested(id)
		LEFT JOIN product_backlog b
			ON b.id = requested.id
		WHERE b.id IS NULL
			OR b.project_id <> $1
		ORDER BY requested.id
	`, strings.Join(values, ", "))

	rows, err := project_TB.db.QueryContext(ctx, query, args...)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	outside := []string{}

	for rows.Next() {
		var id string

		if err := rows.Scan(&id); err != nil {
			return nil, err
		}

		outside = append(outside, id)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return outside, nil
}

// MoveBacklogsToSprint files several items under one sprint in a single
// statement, or takes them all back to the unassigned pool when sprintID is
// blank. The caller has already checked that every item belongs to the sprint's
// project, so this only writes the link and leaves each item's own fields alone.
//
// NULLIF handles the unassign case without a second statement: a blank sprint id
// becomes NULL, which is exactly the "waiting to be claimed" state.
func (project_TB *PostgresProjectRepo) MoveBacklogsToSprint(
	ctx context.Context,
	backlogIDs []string,
	sprintID string,
) (int, error) {

	unique := dedupe(backlogIDs)

	if len(unique) == 0 {
		return 0, nil
	}

	values := make([]string, 0, len(unique))
	args := []interface{}{sprintID}

	for index, id := range unique {
		args = append(args, id)

		values = append(
			values,
			fmt.Sprintf("($%d::UUID)", index+2),
		)
	}

	query := fmt.Sprintf(`
		UPDATE product_backlog b
		SET
			sprint_id = NULLIF($1, '')::UUID,
			updated_at = CURRENT_TIMESTAMP
		FROM (VALUES %s) AS requested(id)
		WHERE b.id = requested.id
	`, strings.Join(values, ", "))

	result, err := project_TB.db.ExecContext(ctx, query, args...)

	if err != nil {
		return 0, err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return 0, err
	}

	return int(rowsAffected), nil
}

// BacklogIDsWithoutSprint counts the items a newly created sprint would pick
// up: unassigned, and not already done. The sprint form uses it to show what
// the sprint is about to take on before anything is saved.
func (project_TB *PostgresProjectRepo) BacklogIDsWithoutSprint(
	ctx context.Context,
	projectID string,
) (int, error) {

	query := `
		SELECT COUNT(*)
		FROM product_backlog
		WHERE project_id = $1
			AND sprint_id IS NULL
			AND COALESCE(status, '') <> 'Completed'
	`

	var total int

	err := project_TB.db.QueryRowContext(
		ctx,
		query,
		projectID,
	).Scan(&total)

	if err != nil {
		return 0, err
	}

	return total, nil
}
func (project_TB *PostgresProjectRepo) DeleteBackLog(ctx context.Context, id string) error {

	query := `
		DELETE FROM product_backlog
		WHERE id = $1
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		id,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"product backlog with id %s not found",
			id,
		)
	}

	return nil
}

const sprintColumns = `
	s.id,
	s.sprint_number,
	s.project_id,
	-- The focus label is optional, so this column can be NULL. It is
	-- COALESCEd like every other optional column here: scanning a NULL into the
	-- Go string field would fail the whole sprint read, not just this one row.
	COALESCE(s.work_type::TEXT, ''),
	COALESCE(s.name, ''),
	COALESCE(s.priority, ''),
	COALESCE(to_char(s.start_date, 'YYYY-MM-DD'), ''),
	COALESCE(to_char(s.end_date, 'YYYY-MM-DD'), ''),
	COALESCE(s.status, ''),
	s.created_at,
	s.updated_at,
	COALESCE(items.total, 0),
	COALESCE(items.done, 0)
`

// sprintFrom adds the per sprint item tallies. It is a LATERAL join rather than
// a second query so a sprint and its progress come back in one round trip, and
// it is safe on the single sprint read as well as the list.
const sprintFrom = `
	FROM sprint AS s
	LEFT JOIN LATERAL (
		SELECT
			COUNT(*) AS total,
			COUNT(*) FILTER (
				WHERE COALESCE(b.status, '') = 'Completed'
			) AS done
		FROM product_backlog b
		WHERE b.sprint_id = s.id
	) AS items ON TRUE
`

// NextSprintNumber gives the caller the next free number for a project. Sprint
// numbers restart at 1 for every project and are never reused, so a project
// that starts with sprint 3 keeps producing 4, 5, 6.
func (project_TB *PostgresProjectRepo) NextSprintNumber(
	ctx context.Context,
	projectID string,
) (int, error) {

	query := `
		SELECT COALESCE(MAX(sprint_number), 0) + 1
		FROM sprint
		WHERE project_id = $1
	`

	var next int

	err := project_TB.db.QueryRowContext(
		ctx,
		query,
		projectID,
	).Scan(&next)

	if err != nil {
		return 0, err
	}

	return next, nil
}

// NextSprintNumberTx is the in-transaction version, used when the number and
// the row that depends on it are written together. Reading the max on the
// pooled connection instead of inside the transaction would let two concurrent
// creates pick the same number, and the unique (project_id, sprint_number)
// constraint would surface that as an opaque error.
func (project_TB *PostgresProjectRepo) NextSprintNumberTx(
	ctx context.Context,
	tx *sql.Tx,
	projectID string,
) (int, error) {

	query := `
		SELECT COALESCE(MAX(sprint_number), 0) + 1
		FROM sprint
		WHERE project_id = $1
	`

	var next int

	err := tx.QueryRowContext(
		ctx,
		query,
		projectID,
	).Scan(&next)

	if err != nil {
		return 0, err
	}

	return next, nil
}

// CreateSprint takes the transaction because the caller claims backlog items
// for the new sprint in the same unit of work, and a sprint that exists with
// nothing assigned to it would be wrong if that second step failed. It returns
// the generated id so the caller can point the claimed items at it.
func (project_TB *PostgresProjectRepo) CreateSprint(
	ctx context.Context,
	tx *sql.Tx,
	sprint entities.Sprint,
) (string, error) {

	query := `
		INSERT INTO sprint (
			sprint_number,
			project_id,
			work_type,
			name,
			priority,
			start_date,
			end_date,
			status,
			updated_at
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
		RETURNING id
	`

	var sprintID string

	err := tx.QueryRowContext(
		ctx,
		query,
		sprint.SprintNumber,
		sprint.ProjectID,
		// work_type is an optional focus label, so a blank one has to become a
		// real NULL. Passing "" straight through asks Postgres to parse the
		// empty string as the column's uuid, which is an error, not a NULL.
		nullIfEmpty(sprint.WorkType),
		nullIfEmpty(sprint.Name),
		nullIfEmpty(sprint.Priority),
		nullIfEmpty(sprint.StartDate),
		nullIfEmpty(sprint.EndDate),
		nullIfEmpty(sprint.Status),
	).Scan(&sprintID)

	if err != nil {
		return "", err
	}

	return sprintID, nil
}

func (project_TB *PostgresProjectRepo) GetSprintByID(
	ctx context.Context,
	id string,
) (*entities.Sprint, error) {

	query := `SELECT ` + sprintColumns + sprintFrom + `
		WHERE s.id = $1
	`

	sprint, err := scanSprint(project_TB.db.QueryRowContext(ctx, query, id))

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf(
				"sprint with id %s not found",
				id,
			)
		}

		return nil, err
	}

	return sprint, nil
}

// GetSprintsForEmployee returns the sprints one employee is involved in: the
// ones they are on the team of, plus the ones belonging to a project they are on
// the team of. An engineer's task board is their own work, so the list is
// narrowed here rather than read whole and filtered on the client, which would
// need one request per sprint to discover the team.
//
// The project's team counts as well, and that is the part worth being explicit
// about: a sprint is a slice of a project, and its own team is allowed to be
// empty until somebody is put on it. Matching sprint_members alone leaves every
// such sprint invisible to everybody, so an engineer assigned to a project sees
// an empty board while the project plainly has sprints running in it.
//
// The item tallies still come from the whole sprint: a sprint's tasks are not
// assigned to individuals, so the board shows the sprint's work and the teams are
// what decide whose board it is.
func (project_TB *PostgresProjectRepo) GetSprintsForEmployee(
	ctx context.Context,
	employeeID string,
) ([]entities.Sprint, error) {

	query := `SELECT ` + sprintColumns + sprintFrom + `
		WHERE EXISTS (
			SELECT 1
			FROM sprint_members AS sm
			WHERE sm.sprint_id = s.id
				AND sm.employee_id = $1
		)
		OR EXISTS (
			SELECT 1
			FROM project_members AS pm
			WHERE pm.project_id = s.project_id
				AND pm.employee_id = $1
		)
		ORDER BY s.project_id, s.sprint_number
	`

	rows, err := project_TB.db.QueryContext(ctx, query, employeeID)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	sprints := make([]entities.Sprint, 0)

	for rows.Next() {
		sprint, err := scanSprint(rows)

		if err != nil {
			return nil, err
		}

		sprints = append(sprints, *sprint)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return sprints, nil
}

// GetAllSprints returns every sprint in the company. The per project and per
// member views are the ones the UI opens on, so this stays for the management
// screens that have to see the whole picture.
func (project_TB *PostgresProjectRepo) GetAllSprints(
	ctx context.Context,
) ([]entities.Sprint, error) {

	query := `SELECT ` + sprintColumns + sprintFrom + `
		ORDER BY s.project_id, s.sprint_number
	`

	rows, err := project_TB.db.QueryContext(ctx, query)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	sprints := make([]entities.Sprint, 0)

	for rows.Next() {
		sprint, err := scanSprint(rows)

		if err != nil {
			return nil, err
		}

		sprints = append(sprints, *sprint)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return sprints, nil
}

// UpdateSprint deliberately leaves sprint_number and project_id alone: the
// number is the project's sequence position, so editing a sprint must not
// renumber it or move it to another project.
func (project_TB *PostgresProjectRepo) UpdateSprint(
	ctx context.Context,
	sprint entities.Sprint,
) error {

	return project_TB.UpdateSprintTx(ctx, nil, sprint)
}

// UpdateSprintTx is the in-transaction form. A nil tx falls back to the pooled
// connection, which is what the plain edit path wants.
//
// The rollover needs the real transaction, not the fallback: it marks the
// sprint Completed and then reads the project's next Planned sprint in the same
// unit of work. Updating through the pool would commit the status change
// immediately, so a later failure would leave a Completed sprint still holding
// work that was never handed over, with nothing left to re-trigger the move
// because the status transition had already happened.
func (project_TB *PostgresProjectRepo) UpdateSprintTx(
	ctx context.Context,
	tx *sql.Tx,
	sprint entities.Sprint,
) error {

	query := `
		UPDATE sprint
		SET work_type = $1,
			name = $2,
			priority = $3,
			start_date = $4,
			end_date = $5,
			status = $6,
			updated_at = CURRENT_TIMESTAMP
		WHERE id = $7
	`

	// A nil tx falls back to the pooled connection, which is what the plain
	// edit path wants.
	var executor executor = project_TB.db

	if tx != nil {
		executor = tx
	}

	result, err := executor.ExecContext(
		ctx,
		query,
		// Same reason as CreateSprint: an empty focus label has to be written as
		// NULL rather than an empty string, which the uuid column rejects.
		nullIfEmpty(sprint.WorkType),
		nullIfEmpty(sprint.Name),
		nullIfEmpty(sprint.Priority),
		nullIfEmpty(sprint.StartDate),
		nullIfEmpty(sprint.EndDate),
		nullIfEmpty(sprint.Status),
		sprint.ID,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"sprint with id %s not found",
			sprint.ID,
		)
	}

	return nil
}

func (project_TB *PostgresProjectRepo) DeleteSprint(
	ctx context.Context,
	id string,
) error {

	query := `
		DELETE FROM sprint
		WHERE id = $1
	`

	result, err := project_TB.db.ExecContext(
		ctx,
		query,
		id,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"sprint with id %s not found",
			id,
		)
	}

	return nil
}

// WorkTypeUsage counts everything that references each work type across both
// tables that do so. The UI uses it to explain why a work type cannot be
// deleted, which it cannot work out from a single table alone.
func (project_TB *PostgresProjectRepo) WorkTypeUsage(
	ctx context.Context,
) (map[string]int, error) {

	query := `
		SELECT work_type, SUM(total)
		FROM (
			SELECT work_type, COUNT(*) AS total
			FROM product_backlog
			GROUP BY work_type

			UNION ALL

			SELECT work_type, COUNT(*) AS total
			FROM sprint
			GROUP BY work_type
		) AS work_type_refs
		GROUP BY work_type
	`

	rows, err := project_TB.db.QueryContext(ctx, query)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	usage := make(map[string]int)

	for rows.Next() {
		var workTypeID string
		var total int

		if err := rows.Scan(&workTypeID, &total); err != nil {
			return nil, err
		}

		usage[workTypeID] = total
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return usage, nil
}

// rowScanner covers both *sql.Row and *sql.Rows so a sprint or backlog row can
// be read the same way whether it is fetched alone or as part of a list.
type rowScanner interface {
	Scan(dest ...any) error
}

// executor covers both *sql.DB and *sql.Tx, so a statement that sometimes needs
// to join an open transaction and sometimes does not is written once.
type executor interface {
	ExecContext(ctx context.Context, query string, args ...any) (sql.Result, error)
}

func scanSprint(scanner rowScanner) (*entities.Sprint, error) {

	var sprint entities.Sprint

	err := scanner.Scan(
		&sprint.ID,
		&sprint.SprintNumber,
		&sprint.ProjectID,
		&sprint.WorkType,
		&sprint.Name,
		&sprint.Priority,
		&sprint.StartDate,
		&sprint.EndDate,
		&sprint.Status,
		&sprint.CreatedAt,
		&sprint.UpdatedAt,
		&sprint.ItemTotal,
		&sprint.ItemDone,
	)

	if err != nil {
		return nil, err
	}

	return &sprint, nil
}

func scanBacklog(scanner rowScanner) (*entities.ProductBacklog, error) {

	var backlog entities.ProductBacklog
	var sprintNumber int

	err := scanner.Scan(
		&backlog.ID,
		&backlog.ProjectID,
		&backlog.WorkType,
		&backlog.SprintID,
		&sprintNumber,
		&backlog.Title,
		&backlog.Status,
		&backlog.CreatedAt,
		&backlog.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	// sprint_id is NULL for an unassigned item, and the joined sprint_number
	// comes back as 0 for it. A pointer lets the JSON say null rather than 0,
	// so the client can tell "no sprint" from "sprint zero".
	if sprintNumber > 0 {
		backlog.SprintNumber = &sprintNumber
	}

	return &backlog, nil
}

// ClaimUnassignedBacklog hands a new sprint everything in its project's backlog
// that is not already spoken for and not already done. Items another sprint
// holds are left alone, so a project with sprints 1 and 2 does not drag sprint
// 1's work into sprint 3.
func (project_TB *PostgresProjectRepo) ClaimUnassignedBacklog(
	ctx context.Context,
	tx *sql.Tx,
	projectID string,
	sprintID string,
) (int, error) {

	query := `
		UPDATE product_backlog
		SET
			sprint_id = $2,
			updated_at = CURRENT_TIMESTAMP
		WHERE project_id = $1
			AND sprint_id IS NULL
			AND COALESCE(status, '') <> 'Completed'
	`

	result, err := tx.ExecContext(ctx, query, projectID, sprintID)

	if err != nil {
		return 0, err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return 0, err
	}

	return int(rowsAffected), nil
}

// UnfinishedBacklogCount is how many of a sprint's items are not done yet. The
// rollover checks it before creating a successor, so closing out a sprint that
// finished everything does not leave an empty sprint behind.
func (project_TB *PostgresProjectRepo) UnfinishedBacklogCount(
	ctx context.Context,
	tx *sql.Tx,
	sprintID string,
) (int, error) {

	query := `
		SELECT COUNT(*)
		FROM product_backlog
		WHERE sprint_id = $1
			AND COALESCE(status, '') <> 'Completed'
	`

	var total int

	err := tx.QueryRowContext(ctx, query, sprintID).Scan(&total)

	if err != nil {
		return 0, err
	}

	return total, nil
}

// NextPlannedSprint finds the sprint a completed sprint's leftovers should roll
// into: the lowest numbered still Planned sprint of the same project. Returns
// nil without an error when the project has none, which is the caller's signal
// to create one.
func (project_TB *PostgresProjectRepo) NextPlannedSprint(
	ctx context.Context,
	tx *sql.Tx,
	projectID string,
) (*entities.Sprint, error) {

	query := `SELECT ` + sprintColumns + sprintFrom + `
		WHERE s.project_id = $1
			AND s.status = 'Planned'
		ORDER BY s.sprint_number ASC
		LIMIT 1
	`

	sprint, err := scanSprint(tx.QueryRowContext(ctx, query, projectID))

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}

		return nil, err
	}

	return sprint, nil
}

// MoveUnfinishedBacklog hands the items a sprint never finished to its
// successor. Items already marked Completed stay behind: they are done, and
// dragging them forward would make a completed sprint look empty.
func (project_TB *PostgresProjectRepo) MoveUnfinishedBacklog(
	ctx context.Context,
	tx *sql.Tx,
	fromSprintID string,
	toSprintID string,
) (int, error) {

	query := `
		UPDATE product_backlog
		SET
			sprint_id = $2,
			updated_at = CURRENT_TIMESTAMP
		WHERE sprint_id = $1
			AND COALESCE(status, '') <> 'Completed'
	`

	result, err := tx.ExecContext(ctx, query, fromSprintID, toSprintID)

	if err != nil {
		return 0, err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return 0, err
	}

	return int(rowsAffected), nil
}

// SprintItemCounts is the per status breakdown of the items in every sprint,
// keyed by sprint id and then by backlog status. The sprint list uses it for
// the progress bar without having to load every backlog item.
func (project_TB *PostgresProjectRepo) SprintItemCounts(
	ctx context.Context,
) (map[string]map[string]int, error) {

	query := `
		SELECT
			sprint_id::TEXT,
			COALESCE(status, ''),
			COUNT(*)
		FROM product_backlog
		WHERE sprint_id IS NOT NULL
		GROUP BY sprint_id, COALESCE(status, '')
	`

	rows, err := project_TB.db.QueryContext(ctx, query)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	counts := make(map[string]map[string]int)

	for rows.Next() {
		var sprintID string
		var status string
		var total int

		if err := rows.Scan(&sprintID, &status, &total); err != nil {
			return nil, err
		}

		if _, ok := counts[sprintID]; !ok {
			counts[sprintID] = make(map[string]int)
		}

		counts[sprintID][status] = total
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return counts, nil
}

// SprintWorkTypeBreakdown groups one sprint's items by work type, so the sprint
// detail view can show what a sprint is actually made of. A sprint is free to
// hold items of several types, so this is a breakdown rather than a single label.
// Items with no work type are reported under an empty id, which the UI renders
// as untyped rather than dropping.
func (project_TB *PostgresProjectRepo) SprintWorkTypeBreakdown(
	ctx context.Context,
	sprintID string,
) ([]entities.SprintWorkTypeCount, error) {

	query := `
		SELECT
			COALESCE(b.work_type::TEXT, ''),
			COALESCE(w.name, ''),
			COUNT(*),
			COUNT(*) FILTER (
				WHERE COALESCE(b.status, '') = 'Completed'
			)
		FROM product_backlog AS b
		LEFT JOIN work_type AS w ON w.id = b.work_type
		WHERE b.sprint_id = $1
		GROUP BY COALESCE(b.work_type::TEXT, ''), COALESCE(w.name, '')
		ORDER BY COUNT(*) DESC, COALESCE(w.name, '') ASC
	`

	rows, err := project_TB.db.QueryContext(ctx, query, sprintID)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	counts := make([]entities.SprintWorkTypeCount, 0)

	for rows.Next() {
		var count entities.SprintWorkTypeCount

		if err := rows.Scan(
			&count.WorkTypeID,
			&count.WorkTypeName,
			&count.Total,
			&count.Done,
		); err != nil {
			return nil, err
		}

		counts = append(counts, count)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return counts, nil
}

// SprintOwnsProject reports whether a sprint belongs to the given project. An
// item can only be filed under a sprint of its own project, and this is what
// keeps a hand posted sprint_id from linking an item to a sprint somewhere else.
func (project_TB *PostgresProjectRepo) SprintOwnsProject(
	ctx context.Context,
	sprintID string,
	projectID string,
) (bool, error) {

	query := `
		SELECT EXISTS (
			SELECT 1
			FROM sprint
			WHERE id = $1
				AND project_id = $2
		)
	`

	var owns bool

	err := project_TB.db.QueryRowContext(
		ctx,
		query,
		sprintID,
		projectID,
	).Scan(&owns)

	if err != nil {
		return false, err
	}

	return owns, nil
}

// SprintExists reports whether a sprint id is real, so a backlog write that
// names a sprint can tell a missing sprint from a wrong project.
func (project_TB *PostgresProjectRepo) SprintExists(
	ctx context.Context,
	sprintID string,
) (bool, error) {

	query := `SELECT EXISTS (SELECT 1 FROM sprint WHERE id = $1)`

	var exists bool

	err := project_TB.db.QueryRowContext(ctx, query, sprintID).Scan(&exists)

	if err != nil {
		return false, err
	}

	return exists, nil
}

// GetSprintMembers is one sprint's team, with the employee details joined in so
// the panel can render it without another request.
func (project_TB *PostgresProjectRepo) GetSprintMembers(
	ctx context.Context,
	sprintID string,
) ([]entities.SprintMember, error) {

	query := `
		SELECT
			sm.sprint_id,
			sm.employee_id,
			TRIM(CONCAT_WS(' ', e.first_name, e.middle_name, e.last_name)),
			COALESCE(e.email, ''),
			COALESCE(e.phone_number, ''),
			COALESCE(e.photo, ''),
			COALESCE(dep.name, ''),
			COALESCE(des.name, ''),
			sm.assigned_at
		FROM sprint_members sm
		JOIN employees e
			ON e.id = sm.employee_id
		LEFT JOIN departments dep
			ON dep.id = e.department
		LEFT JOIN designations des
			ON des.id = e.designation
		WHERE sm.sprint_id = $1
		ORDER BY e.first_name ASC, e.last_name ASC
	`

	rows, err := project_TB.db.QueryContext(ctx, query, sprintID)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	members := []entities.SprintMember{}

	for rows.Next() {
		var member entities.SprintMember

		if err := rows.Scan(
			&member.SprintID,
			&member.EmployeeID,
			&member.Name,
			&member.Email,
			&member.PhoneNumber,
			&member.Photo,
			&member.Department,
			&member.Designation,
			&member.AssignedAt,
		); err != nil {
			return nil, err
		}

		members = append(members, member)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return members, nil
}

// AddSprintMembers puts people on a sprint. Idempotent: someone already on the
// sprint is skipped rather than treated as an error, so the returned count is
// the number actually added.
func (project_TB *PostgresProjectRepo) AddSprintMembers(
	ctx context.Context,
	sprintID string,
	employeeIDs []string,
) (int, error) {

	unique := dedupe(employeeIDs)

	if len(unique) == 0 {
		return 0, nil
	}

	values := make([]string, 0, len(unique))
	args := []interface{}{sprintID}

	// sprint_id is a UUID but employee_id is a VARCHAR code such as NVX00003,
	// so the two placeholders are cast to different types. Casting the employee
	// ids to UUID would fail on every real employee id.
	for index, id := range unique {
		args = append(args, id)

		values = append(
			values,
			fmt.Sprintf("($%d::VARCHAR)", index+2),
		)
	}

	query := fmt.Sprintf(`
		INSERT INTO sprint_members (sprint_id, employee_id, assigned_at)
		SELECT $1::UUID, employee_id, CURRENT_TIMESTAMP
		FROM (VALUES %s) AS requested(employee_id)
		ON CONFLICT (sprint_id, employee_id) DO NOTHING
	`, strings.Join(values, ", "))

	result, err := project_TB.db.ExecContext(ctx, query, args...)

	if err != nil {
		return 0, err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return 0, err
	}

	return int(rowsAffected), nil
}

// RemoveSprintMember takes one person off a sprint. Removing someone who is not
// on it is an error rather than a silent no-op, so a stale client cannot report
// a removal that never happened.
func (project_TB *PostgresProjectRepo) RemoveSprintMember(
	ctx context.Context,
	sprintID string,
	employeeID string,
) error {

	query := `
		DELETE FROM sprint_members
		WHERE sprint_id = $1
			AND employee_id = $2
	`

	result, err := project_TB.db.ExecContext(ctx, query, sprintID, employeeID)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf(
			"employee %s is not assigned to sprint %s",
			employeeID,
			sprintID,
		)
	}

	return nil
}

// MissingProjectMemberIDs returns the given employees who are not on the
// project. A sprint's team is a subset of the project team, so this is how the
// service rejects someone who has to be added to the project first.
func (project_TB *PostgresProjectRepo) MissingProjectMemberIDs(
	ctx context.Context,
	projectID string,
	employeeIDs []string,
) ([]string, error) {

	unique := dedupe(employeeIDs)

	if len(unique) == 0 {
		return nil, nil
	}

	values := make([]string, 0, len(unique))
	args := []interface{}{projectID}

	for index, id := range unique {
		args = append(args, id)

		values = append(
			values,
			fmt.Sprintf("($%d::VARCHAR)", index+2),
		)
	}

	query := fmt.Sprintf(`
		SELECT requested.employee_id
		FROM (VALUES %s) AS requested(employee_id)
		WHERE NOT EXISTS (
			SELECT 1
			FROM project_members pm
			WHERE pm.project_id = $1
				AND pm.employee_id = requested.employee_id
		)
		ORDER BY requested.employee_id
	`, strings.Join(values, ", "))

	rows, err := project_TB.db.QueryContext(ctx, query, args...)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	missing := []string{}

	for rows.Next() {
		var id string

		if err := rows.Scan(&id); err != nil {
			return nil, err
		}

		missing = append(missing, id)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return missing, nil
}
