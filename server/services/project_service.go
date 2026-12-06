package services

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"myapp/entities"
	"myapp/repository"
	"strings"
	"time"
)

type ProjectServices struct {
	repo repository.ProjectRepository
	db   *sql.DB
}

func NewProjectServices(db *sql.DB, repo repository.ProjectRepository) *ProjectServices {
	return &ProjectServices{
		repo: repo,
		db:   db,
	}
}

// ErrInvalidProject marks a request the caller got wrong, as opposed to a
// database failure, so the handler can answer 400 instead of 500.
var ErrInvalidProject = errors.New("invalid project")

// ErrWorkTypeInUse marks a delete that other rows still reference.
var ErrWorkTypeInUse = errors.New("work type is in use")

// ErrInvalidSprint marks a sprint request the caller got wrong, so the handler
// can answer 400 instead of 500.
var ErrInvalidSprint = errors.New("invalid sprint")

// ErrInvalidBacklog marks a backlog request the caller got wrong, in the same
// way ErrInvalidSprint does for sprints.
var ErrInvalidBacklog = errors.New("invalid backlog item")

// Sprint statuses and priorities the API accepts. The sprint table has no CHECK
// constraints on these columns, so the list lives here to keep the values the
// API can write in one place.
var (
	SprintStatuses   = []string{"Planned", "Active", "Completed"}
	SprintPriorities = []string{"Low", "Medium", "High"}
)

// BacklogStatuses are the columns the kanban board moves a task between. Like
// the sprint values, the backlog table has no CHECK constraint on status, so
// this is the only thing stopping a drag writing a column nothing reads.
var BacklogStatuses = []string{
	"Pending",
	"In Progress",
	"In Review",
	"Completed",
	"On Hold",
}

// The statuses the rollover logic needs to name directly.
const (
	SprintStatusPlanned   = "Planned"
	SprintStatusCompleted = "Completed"
)

// parseSprintDate checks a YYYY-MM-DD value. A blank field is allowed and
// reported as "not set" so it can be stored as NULL, but a malformed one is
// rejected here rather than reaching the DATE column.
func parseSprintDate(value string) (time.Time, bool, error) {
	trimmed := strings.TrimSpace(value)

	if trimmed == "" {
		return time.Time{}, false, nil
	}

	parsed, err := time.Parse("2006-01-02", trimmed)

	if err != nil {
		return time.Time{}, false, fmt.Errorf(
			"%w: %q is not a valid date, use YYYY-MM-DD",
			ErrInvalidSprint,
			trimmed,
		)
	}

	return parsed, true, nil
}

func contains(values []string, target string) bool {
	for _, value := range values {
		if value == target {
			return true
		}
	}

	return false
}

// dedupe trims and removes blanks and repeats while keeping the original order,
// so a repeated id is not validated or inserted twice.
func dedupe(values []string) []string {
	seen := make(map[string]struct{}, len(values))
	unique := make([]string, 0, len(values))

	for _, value := range values {
		trimmed := strings.TrimSpace(value)

		if trimmed == "" {
			continue
		}

		if _, ok := seen[trimmed]; ok {
			continue
		}

		seen[trimmed] = struct{}{}

		unique = append(unique, trimmed)
	}

	return unique
}

// validateSprint checks the caller supplied fields. The sprint number is not
// part of it because the server assigns that. Work type is not required either:
// it is only a focus label, since a sprint holds items of every work type and
// claims the project's whole unassigned backlog.
func validateSprint(sprint entities.Sprint) error {
	if strings.TrimSpace(sprint.ProjectID) == "" {
		return fmt.Errorf(
			"%w: project is required",
			ErrInvalidSprint,
		)
	}

	if len(strings.TrimSpace(sprint.Name)) > 100 {
		return fmt.Errorf(
			"%w: name cannot exceed 100 characters",
			ErrInvalidSprint,
		)
	}

	if !contains(SprintStatuses, sprint.Status) {
		return fmt.Errorf(
			"%w: status must be one of %s",
			ErrInvalidSprint,
			strings.Join(SprintStatuses, ", "),
		)
	}

	if !contains(SprintPriorities, sprint.Priority) {
		return fmt.Errorf(
			"%w: priority must be one of %s",
			ErrInvalidSprint,
			strings.Join(SprintPriorities, ", "),
		)
	}

	start, hasStart, err := parseSprintDate(sprint.StartDate)

	if err != nil {
		return err
	}

	end, hasEnd, err := parseSprintDate(sprint.EndDate)

	if err != nil {
		return err
	}

	if hasStart && hasEnd && end.Before(start) {
		return fmt.Errorf(
			"%w: end date cannot be before start date",
			ErrInvalidSprint,
		)
	}

	return nil
}

// validateProject rejects the fields the database marks NOT NULL before a
// statement is built, so a blank input surfaces as a readable message instead
// of a Postgres cast or constraint error.
func validateProject(project entities.Project) error {
	if strings.TrimSpace(project.Name) == "" {
		return fmt.Errorf("%w: project name is required", ErrInvalidProject)
	}

	if strings.TrimSpace(project.StartDate) == "" {
		return fmt.Errorf("%w: start date is required", ErrInvalidProject)
	}

	if strings.TrimSpace(project.Status) == "" {
		return fmt.Errorf("%w: status is required", ErrInvalidProject)
	}

	if strings.TrimSpace(project.Budget) == "" {
		return fmt.Errorf("%w: budget is required", ErrInvalidProject)
	}

	if strings.TrimSpace(project.Progress) == "" {
		return fmt.Errorf("%w: progress is required", ErrInvalidProject)
	}

	return nil
}

func (project_service *ProjectServices) CreateProjectService(ctx context.Context, project entities.Project) (string, error) {
	if err := validateProject(project); err != nil {
		return "", err
	}

	tx, err := project_service.db.BeginTx(ctx, nil)

	if err != nil {
		return "", err
	}

	defer tx.Rollback()

	projectID, err := project_service.repo.GenerateProjectID(ctx, tx)

	if err != nil {
		return "", err
	}

	project.ID = projectID

	project_id, err := project_service.repo.Create(ctx, tx, project)

	if err != nil {
		return "", err
	}

	for i := 0; i < len(project.Employees); i++ {
		var ProjectAssign entities.ProjectMembers

		ProjectAssign.ProjectID = project_id
		ProjectAssign.EmpID = project.Employees[i]

		err := project_service.repo.Members(ctx, tx, ProjectAssign)

		if err != nil {
			return "", err
		}
	}

	err = tx.Commit()

	if err != nil {
		return "", err
	}

	return "project created successfully", nil

}

func (project_service *ProjectServices) DisplayProjectService(
	ctx context.Context,
) ([]entities.DisplayProject, error) {

	projects, err := project_service.repo.DisplayProject(ctx)

	if err != nil {
		return nil, err
	}

	return projects, nil
}

func (project_service *ProjectServices) UpdateProjectService(
	ctx context.Context,
	project entities.Project,
) error {

	if err := validateProject(project); err != nil {
		return err
	}

	if project.ID == "" {
		return fmt.Errorf("project id is required")
	}

	err := project_service.repo.Update(ctx, project)

	if err != nil {
		return fmt.Errorf("failed to update project: %w", err)
	}

	return nil
}

func (project_service *ProjectServices) DeleteProjectService(
	ctx context.Context,
	id string,
) error {

	err := project_service.repo.Delete(ctx, id)

	if err != nil {
		return fmt.Errorf("failed to delete project: %w", err)
	}

	return nil
}

func (project_service *ProjectServices) GetProjectMembersService(
	ctx context.Context,
	projectID string,
) ([]entities.ProjectMember, error) {

	if err := project_service.ensureProjectExists(ctx, projectID); err != nil {
		return nil, err
	}

	members, err := project_service.repo.GetProjectMembers(ctx, projectID)

	if err != nil {
		return nil, fmt.Errorf("failed to get project members: %w", err)
	}

	return members, nil
}

func (project_service *ProjectServices) AddProjectMembersService(
	ctx context.Context,
	projectID string,
	employeeIDs []string,
) (int, error) {

	if err := project_service.ensureProjectExists(ctx, projectID); err != nil {
		return 0, err
	}

	if len(employeeIDs) == 0 {
		return 0, nil
	}

	missing, err := project_service.repo.MissingEmployeeIDs(
		ctx,
		employeeIDs,
	)

	if err != nil {
		return 0, fmt.Errorf("failed to validate employees: %w", err)
	}

	if len(missing) > 0 {
		return 0, fmt.Errorf(
			"unknown employee id(s): %s",
			strings.Join(missing, ", "),
		)
	}

	added, err := project_service.repo.AddMembers(
		ctx,
		projectID,
		employeeIDs,
	)

	if err != nil {
		return 0, fmt.Errorf("failed to add project members: %w", err)
	}

	return added, nil
}

func (project_service *ProjectServices) RemoveProjectMemberService(
	ctx context.Context,
	projectID string,
	employeeID string,
) error {

	if err := project_service.ensureProjectExists(ctx, projectID); err != nil {
		return err
	}

	if employeeID == "" {
		return fmt.Errorf("employee id is required")
	}

	if err := project_service.repo.RemoveMember(
		ctx,
		projectID,
		employeeID,
	); err != nil {
		return fmt.Errorf("failed to remove project member: %w", err)
	}

	return nil
}

func (project_service *ProjectServices) ensureProjectExists(
	ctx context.Context,
	projectID string,
) error {

	if projectID == "" {
		return fmt.Errorf("project id is required")
	}

	exists, err := project_service.repo.ProjectExists(ctx, projectID)

	if err != nil {
		return fmt.Errorf("failed to look up project: %w", err)
	}

	if !exists {
		return fmt.Errorf("project with id %s not found", projectID)
	}

	return nil
}

func (project_service *ProjectServices) CreateWorkTypeService(
	ctx context.Context,
	workType entities.WorkType,
) error {

	if err := project_service.repo.CreateWorkType(ctx, workType); err != nil {
		return fmt.Errorf("failed to create work type: %w", err)
	}

	return nil
}

func (project_service *ProjectServices) GetWorkTypeByIDService(
	ctx context.Context,
	id string,
) (entities.WorkType, error) {

	workType, err := project_service.repo.GetByID(ctx, id)
	if err != nil {
		return entities.WorkType{}, fmt.Errorf(
			"failed to get work type: %w",
			err,
		)
	}

	return workType, nil
}

func (project_service *ProjectServices) GetAllWorkTypesService(
	ctx context.Context,
) ([]entities.WorkType, error) {

	workTypes, err := project_service.repo.GetAll(ctx)
	if err != nil {
		return nil, fmt.Errorf(
			"failed to get work types: %w",
			err,
		)
	}

	return workTypes, nil
}

func (project_service *ProjectServices) UpdateWorkTypeService(
	ctx context.Context,
	workType entities.WorkType,
) error {

	if err := project_service.repo.UpdateWorkType(
		ctx,
		workType,
	); err != nil {
		return fmt.Errorf(
			"failed to update work type: %w",
			err,
		)
	}

	return nil
}

func (project_service *ProjectServices) DeleteWorkTypeService(
	ctx context.Context,
	id string,
) error {

	inUse, err := project_service.repo.IsWorkTypeInUse(ctx, id)

	if err != nil {
		return fmt.Errorf("failed to check work type usage: %w", err)
	}

	if inUse {
		return fmt.Errorf(
			"%w: it is still used by backlog items or sprints",
			ErrWorkTypeInUse,
		)
	}

	if err := project_service.repo.DeleteWorkType(ctx, id); err != nil {
		return fmt.Errorf(
			"failed to delete work type: %w",
			err,
		)
	}

	return nil
}

func (project_service *ProjectServices) CreateBacklogService(
	ctx context.Context,
	backlog entities.ProductBacklog,
) error {

	if err := project_service.repo.CreateBackLog(
		ctx,
		backlog,
	); err != nil {
		return fmt.Errorf(
			"failed to create backlog: %w",
			err,
		)
	}

	return nil
}

func (project_service *ProjectServices) GetBacklogByIDService(
	ctx context.Context,
	id string,
) (*entities.ProductBacklog, error) {

	backlog, err := project_service.repo.GetBacklogByID(
		ctx,
		id,
	)

	if err != nil {
		return nil, fmt.Errorf(
			"failed to get backlog: %w",
			err,
		)
	}

	return backlog, nil
}

func (project_service *ProjectServices) GetAllBacklogService(
	ctx context.Context,
) ([]entities.ProductBacklog, error) {

	backlogs, err := project_service.repo.GetAllBackLog(ctx)
	if err != nil {
		return nil, fmt.Errorf(
			"failed to get backlogs: %w",
			err,
		)
	}

	return backlogs, nil
}

func (project_service *ProjectServices) UpdateBacklogService(
	ctx context.Context,
	backlog entities.ProductBacklog,
) error {

	if err := project_service.repo.UpdateBacklog(
		ctx,
		backlog,
	); err != nil {
		return fmt.Errorf(
			"failed to update backlog: %w",
			err,
		)
	}

	return nil
}

// UpdateBacklogStatusService moves one backlog item to another status. It is
// the drag a user makes on the kanban board, so like the sprint move it only
// touches the one field being changed and returns the item as it now stands,
// letting the board patch the card in place rather than refetch the board.
//
// The status is checked against BacklogStatuses because the column is free text
// in the database: an unknown value would be stored happily and then appear on
// no board column, so the card would silently vanish from the view.
func (project_service *ProjectServices) UpdateBacklogStatusService(
	ctx context.Context,
	backlogID string,
	status string,
) (entities.ProductBacklog, error) {

	var empty entities.ProductBacklog

	if strings.TrimSpace(backlogID) == "" {
		return empty, fmt.Errorf("%w: backlog id is required", ErrInvalidBacklog)
	}

	trimmedStatus := strings.TrimSpace(status)

	if !contains(BacklogStatuses, trimmedStatus) {
		return empty, fmt.Errorf(
			"%w: %q is not a valid status, use one of %s",
			ErrInvalidBacklog,
			status,
			strings.Join(BacklogStatuses, ", "),
		)
	}

	if err := project_service.repo.UpdateBacklogStatus(
		ctx,
		strings.TrimSpace(backlogID),
		trimmedStatus,
	); err != nil {
		return empty, fmt.Errorf(
			"failed to update backlog: %w",
			err,
		)
	}

	updated, err := project_service.repo.GetBacklogByID(
		ctx,
		strings.TrimSpace(backlogID),
	)

	if err != nil {
		return empty, err
	}

	return *updated, nil
}

// UpdateBacklogAssignmentService files a backlog item under a sprint, or takes
// it back out to the unassigned pool when sprintID is blank. It is the move a
// user makes in the sprint detail view, so it only touches the link between an
// item and a sprint and leaves the item's own fields alone.
//
// The sprint has to belong to the item's own project. A sprint claims from its
// own project's backlog, so an item parked under another project's sprint would
// never be seen as unassigned again and its project filter would disagree with
// the sprint list it appears in.
func (project_service *ProjectServices) UpdateBacklogAssignmentService(
	ctx context.Context,
	backlogID string,
	sprintID string,
) (entities.ProductBacklog, error) {

	var empty entities.ProductBacklog

	if strings.TrimSpace(backlogID) == "" {
		return empty, fmt.Errorf("%w: backlog id is required", ErrInvalidBacklog)
	}

	backlog, err := project_service.repo.GetBacklogByID(ctx, backlogID)

	if err != nil {
		return empty, err
	}

	if strings.TrimSpace(sprintID) != "" {
		exists, err := project_service.repo.SprintExists(ctx, sprintID)

		if err != nil {
			return empty, fmt.Errorf(
				"failed to look up sprint: %w",
				err,
			)
		}

		if !exists {
			return empty, fmt.Errorf(
				"%w: sprint %s does not exist",
				ErrInvalidBacklog,
				sprintID,
			)
		}

		owns, err := project_service.repo.SprintOwnsProject(
			ctx,
			sprintID,
			backlog.ProjectID,
		)

		if err != nil {
			return empty, fmt.Errorf(
				"failed to check the sprint: %w",
				err,
			)
		}

		if !owns {
			return empty, fmt.Errorf(
				"%w: sprint %s belongs to another project",
				ErrInvalidBacklog,
				sprintID,
			)
		}
	}

	backlog.SprintID = strings.TrimSpace(sprintID)

	if err := project_service.repo.UpdateBacklog(ctx, *backlog); err != nil {
		return empty, fmt.Errorf(
			"failed to update backlog: %w",
			err,
		)
	}

	updated, err := project_service.repo.GetBacklogByID(ctx, backlogID)

	if err != nil {
		return empty, err
	}

	return *updated, nil
}

// MoveBacklogsToSprintService files a selection of backlog items under one
// sprint, or takes the whole selection back to the unassigned pool when sprintID
// is blank. This is the bulk counterpart of UpdateBacklogAssignmentService: the
// backlog view selects tasks and sends them to a sprint, rather than each task
// being dragged across one at a time.
//
// The whole selection is checked before any of it is written. A sprint claims
// from its own project's backlog, so an item from another project would end up
// parked under a sprint that can never see it as unassigned again. Rejecting the
// batch with the offending ids is clearer than quietly moving the rows that do
// fit and leaving the user to work out which ones did not.
func (project_service *ProjectServices) MoveBacklogsToSprintService(
	ctx context.Context,
	backlogIDs []string,
	sprintID string,
) (int, error) {

	unique := dedupe(backlogIDs)

	if len(unique) == 0 {
		return 0, fmt.Errorf(
			"%w: select at least one backlog item",
			ErrInvalidBacklog,
		)
	}

	sprintID = strings.TrimSpace(sprintID)

	if sprintID != "" {
		sprint, err := project_service.ensureSprintExists(ctx, sprintID)

		if err != nil {
			return 0, err
		}

		// A closed sprint has already handed its unfinished work on, so filing
		// more work under it would strand it with no successor to roll into.
		if sprint.Status == SprintStatusCompleted {
			return 0, fmt.Errorf(
				"%w: sprint %d is completed, so tasks can no longer be added to it",
				ErrInvalidSprint,
				sprint.SprintNumber,
			)
		}

		outside, err := project_service.repo.BacklogIDsOutsideProject(
			ctx,
			unique,
			sprint.ProjectID,
		)

		if err != nil {
			return 0, fmt.Errorf(
				"failed to check the selected items: %w",
				err,
			)
		}

		if len(outside) > 0 {
			return 0, fmt.Errorf(
				"%w: sprint %d belongs to a different project, so these items cannot go into it: %s",
				ErrInvalidBacklog,
				sprint.SprintNumber,
				strings.Join(outside, ", "),
			)
		}
	}

	moved, err := project_service.repo.MoveBacklogsToSprint(
		ctx,
		unique,
		sprintID,
	)

	if err != nil {
		return 0, fmt.Errorf(
			"failed to move the backlog items: %w",
			err,
		)
	}

	return moved, nil
}

// GetSprintWorkTypeBreakdownService reports what a sprint is made of, so the
// detail view can show the mix of work types rather than one label.
func (project_service *ProjectServices) GetSprintWorkTypeBreakdownService(
	ctx context.Context,
	sprintID string,
) ([]entities.SprintWorkTypeCount, error) {

	if strings.TrimSpace(sprintID) == "" {
		return nil, fmt.Errorf(
			"%w: sprint id is required",
			ErrInvalidSprint,
		)
	}

	counts, err := project_service.repo.SprintWorkTypeBreakdown(ctx, sprintID)

	if err != nil {
		return nil, fmt.Errorf(
			"failed to get the sprint work types: %w",
			err,
		)
	}

	return counts, nil
}

// ensureSprintExists resolves and checks a sprint id, so the member endpoints
// fail with a readable message on a stale id instead of a foreign key error.
func (project_service *ProjectServices) ensureSprintExists(
	ctx context.Context,
	sprintID string,
) (*entities.Sprint, error) {

	if strings.TrimSpace(sprintID) == "" {
		return nil, fmt.Errorf(
			"%w: sprint id is required",
			ErrInvalidSprint,
		)
	}

	sprint, err := project_service.repo.GetSprintByID(ctx, sprintID)

	if err != nil {
		return nil, err
	}

	if sprint == nil {
		return nil, fmt.Errorf(
			"%w: sprint %s does not exist",
			ErrInvalidSprint,
			sprintID,
		)
	}

	return sprint, nil
}

// GetSprintMembersService reports who is working on a sprint.
func (project_service *ProjectServices) GetSprintMembersService(
	ctx context.Context,
	sprintID string,
) ([]entities.SprintMember, error) {

	if _, err := project_service.ensureSprintExists(
		ctx,
		sprintID,
	); err != nil {
		return nil, err
	}

	members, err := project_service.repo.GetSprintMembers(ctx, sprintID)

	if err != nil {
		return nil, fmt.Errorf(
			"failed to get the sprint team: %w",
			err,
		)
	}

	return members, nil
}

// AddSprintMembersService puts people on a sprint.
//
// A sprint's team is a subset of its project's team, so someone who is not on
// the project yet is rejected by name rather than quietly added. That keeps the
// two views agreeing: a sprint cannot be staffed by someone who does not show up
// under the project.
func (project_service *ProjectServices) AddSprintMembersService(
	ctx context.Context,
	sprintID string,
	employeeIDs []string,
) (int, error) {

	sprint, err := project_service.ensureSprintExists(ctx, sprintID)

	if err != nil {
		return 0, err
	}

	unique := dedupe(employeeIDs)

	if len(unique) == 0 {
		return 0, fmt.Errorf(
			"%w: at least one employee is required",
			ErrInvalidSprint,
		)
	}

	// A closed sprint's team is a record of who worked it. Adding to it would
	// rewrite history, so the change is refused rather than quietly recorded.
	if sprint.Status == SprintStatusCompleted {
		return 0, fmt.Errorf(
			"%w: sprint %d is completed, so its team can no longer be changed",
			ErrInvalidSprint,
			sprint.SprintNumber,
		)
	}

	unknown, err := project_service.repo.MissingEmployeeIDs(ctx, unique)

	if err != nil {
		return 0, fmt.Errorf(
			"failed to validate employees: %w",
			err,
		)
	}

	if len(unknown) > 0 {
		return 0, fmt.Errorf(
			"%w: unknown employee id(s): %s",
			ErrInvalidSprint,
			strings.Join(unknown, ", "),
		)
	}

	offProject, err := project_service.repo.MissingProjectMemberIDs(
		ctx,
		sprint.ProjectID,
		unique,
	)

	if err != nil {
		return 0, fmt.Errorf(
			"failed to check the project team: %w",
			err,
		)
	}

	if len(offProject) > 0 {
		return 0, fmt.Errorf(
			"%w: add these to the project team first: %s",
			ErrInvalidSprint,
			strings.Join(offProject, ", "),
		)
	}

	added, err := project_service.repo.AddSprintMembers(
		ctx,
		sprintID,
		unique,
	)

	if err != nil {
		return 0, fmt.Errorf(
			"failed to add sprint members: %w",
			err,
		)
	}

	return added, nil
}

// RemoveSprintMemberService takes one person off a sprint.
func (project_service *ProjectServices) RemoveSprintMemberService(
	ctx context.Context,
	sprintID string,
	employeeID string,
) error {

	sprint, err := project_service.ensureSprintExists(
		ctx,
		sprintID,
	)

	if err != nil {
		return err
	}

	if strings.TrimSpace(employeeID) == "" {
		return fmt.Errorf(
			"%w: employee id is required",
			ErrInvalidSprint,
		)
	}

	// Same reasoning as AddSprintMembersService: who worked a closed sprint is
	// settled, so the roster is not editable after the fact.
	if sprint.Status == SprintStatusCompleted {
		return fmt.Errorf(
			"%w: sprint %d is completed, so its team can no longer be changed",
			ErrInvalidSprint,
			sprint.SprintNumber,
		)
	}

	if err := project_service.repo.RemoveSprintMember(
		ctx,
		sprintID,
		employeeID,
	); err != nil {
		if strings.Contains(err.Error(), "is not assigned to sprint") {
			return fmt.Errorf("%w: %s", ErrInvalidSprint, err.Error())
		}

		return fmt.Errorf(
			"failed to remove the sprint member: %w",
			err,
		)
	}

	return nil
}

func (project_service *ProjectServices) DeleteBacklogService(
	ctx context.Context,
	id string,
) error {

	if err := project_service.repo.DeleteBackLog(
		ctx,
		id,
	); err != nil {
		return fmt.Errorf(
			"failed to delete backlog: %w",
			err,
		)
	}

	return nil
}

// GetWorkTypeUsageService reports how much references each work type has.
func (project_service *ProjectServices) GetWorkTypeUsageService(
	ctx context.Context,
) (map[string]int, error) {

	usage, err := project_service.repo.WorkTypeUsage(ctx)

	if err != nil {
		return nil, fmt.Errorf(
			"failed to get work type usage: %w",
			err,
		)
	}

	return usage, nil
}

// NextSprintNumberService tells the UI which number the next sprint of a
// project will get, so the form can show it before anything is saved.
func (project_service *ProjectServices) NextSprintNumberService(
	ctx context.Context,
	projectID string,
) (int, error) {

	exists, err := project_service.repo.ProjectExists(
		ctx,
		projectID,
	)

	if err != nil {
		return 0, fmt.Errorf(
			"failed to verify project: %w",
			err,
		)
	}

	if !exists {
		return 0, fmt.Errorf(
			"%w: project %s does not exist",
			ErrInvalidSprint,
			projectID,
		)
	}

	next, err := project_service.repo.NextSprintNumber(
		ctx,
		projectID,
	)

	if err != nil {
		return 0, fmt.Errorf(
			"failed to work out the next sprint number: %w",
			err,
		)
	}

	return next, nil
}

// SprintResult is what a sprint write reports back, so the UI can say what
// happened to the backlog rather than just "saved". ItemsClaimed is set on
// create. ItemsRolledOver and RolloverSprintNumber are set when a sprint is
// completed and its unfinished work is handed to a successor, and
// RolloverSprintCreated says whether that successor had to be opened.
type SprintResult struct {
	SprintNumber          int  `json:"sprint_number"`
	ItemsClaimed          int  `json:"items_claimed"`
	ItemsRolledOver       int  `json:"items_rolled_over"`
	RolloverSprintNumber  int  `json:"rollover_sprint_number"`
	RolloverSprintCreated bool `json:"rollover_sprint_created"`
}

// UnclaimedBacklogCountService tells the sprint form how many backlog items a
// new sprint for this project would take on, so the effect is visible before
// anything is saved.
func (project_service *ProjectServices) UnclaimedBacklogCountService(
	ctx context.Context,
	projectID string,
) (int, error) {
	exists, err := project_service.repo.ProjectExists(ctx, projectID)

	if err != nil {
		return 0, fmt.Errorf("failed to verify project: %w", err)
	}

	if !exists {
		return 0, fmt.Errorf(
			"%w: project %s does not exist",
			ErrInvalidSprint,
			projectID,
		)
	}

	total, err := project_service.repo.BacklogIDsWithoutSprint(ctx, projectID)

	if err != nil {
		return 0, fmt.Errorf("failed to count backlog items: %w", err)
	}

	return total, nil
}

// CreateSprintService assigns the sprint number itself rather than trusting
// the request, so the 1, 2, 3 sequence per project cannot be broken by a hand
// typed value. The new sprint then claims the project's unassigned, unfinished
// backlog, so a sprint is always built out of real queued work.
func (project_service *ProjectServices) CreateSprintService(
	ctx context.Context,
	sprint entities.Sprint,
) (SprintResult, error) {
	var result SprintResult

	sprint.SprintNumber = 0

	if err := validateSprint(sprint); err != nil {
		return result, err
	}

	if _, err := project_service.NextSprintNumberService(
		ctx,
		sprint.ProjectID,
	); err != nil {
		return result, err
	}

	tx, err := project_service.db.BeginTx(ctx, nil)

	if err != nil {
		return result, err
	}

	defer tx.Rollback()

	// Recomputed inside the transaction rather than reusing the value read
	// above, so the number and the row that depends on it cannot disagree if
	// another sprint is created in between.
	next, err := project_service.repo.NextSprintNumberTx(
		ctx,
		tx,
		sprint.ProjectID,
	)

	if err != nil {
		return result, fmt.Errorf(
			"failed to work out the next sprint number: %w",
			err,
		)
	}

	sprint.SprintNumber = next

	sprintID, err := project_service.repo.CreateSprint(ctx, tx, sprint)

	if err != nil {
		return result, fmt.Errorf("failed to create sprint: %w", err)
	}

	claimed, err := project_service.repo.ClaimUnassignedBacklog(
		ctx,
		tx,
		sprint.ProjectID,
		sprintID,
	)

	if err != nil {
		return result, fmt.Errorf(
			"failed to assign backlog items to the sprint: %w",
			err,
		)
	}

	if err := tx.Commit(); err != nil {
		return result, err
	}

	result.SprintNumber = next
	result.ItemsClaimed = claimed

	return result, nil
}

func (project_service *ProjectServices) GetSprintByIDService(
	ctx context.Context,
	id string,
) (*entities.Sprint, error) {

	sprint, err := project_service.repo.GetSprintByID(ctx, id)

	if err != nil {
		return nil, fmt.Errorf(
			"failed to get sprint: %w",
			err,
		)
	}

	return sprint, nil
}

func (project_service *ProjectServices) GetAllSprintsService(
	ctx context.Context,
) ([]entities.Sprint, error) {

	sprints, err := project_service.repo.GetAllSprints(ctx)

	if err != nil {
		return nil, fmt.Errorf(
			"failed to get sprints: %w",
			err,
		)
	}

	return sprints, nil
}

// GetSprintsForEmployeeService returns the sprints one employee is involved in.
// A blank id is refused rather than treated as "no filter": an empty string
// matches neither team table, so it would quietly answer with an empty board and
// read as "this engineer has no work" when the truth is that the id never
// arrived.
func (project_service *ProjectServices) GetSprintsForEmployeeService(
	ctx context.Context,
	employeeID string,
) ([]entities.Sprint, error) {

	trimmed := strings.TrimSpace(employeeID)

	if trimmed == "" {
		return nil, fmt.Errorf(
			"%w: employee id is required",
			ErrInvalidSprint,
		)
	}

	sprints, err := project_service.repo.GetSprintsForEmployee(ctx, trimmed)

	if err != nil {
		return nil, fmt.Errorf(
			"failed to get sprints: %w",
			err,
		)
	}

	return sprints, nil
}

// UpdateSprintService saves the edit, and when that edit closes the sprint out
// it hands the work the sprint never finished to the project's next Planned
// sprint, opening one if the project has none waiting. The handover only runs
// on the transition into Completed, so re-saving a sprint that was already
// Completed does not keep dragging its items forward.
func (project_service *ProjectServices) UpdateSprintService(
	ctx context.Context,
	sprint entities.Sprint,
) (SprintResult, error) {
	var result SprintResult

	if err := validateSprint(sprint); err != nil {
		return result, err
	}

	current, err := project_service.repo.GetSprintByID(ctx, sprint.ID)

	if err != nil {
		return result, err
	}

	completing := sprint.Status == SprintStatusCompleted &&
		current.Status != SprintStatusCompleted

	if !completing {
		if err := project_service.repo.UpdateSprint(
			ctx,
			sprint,
		); err != nil {
			return result, fmt.Errorf(
				"failed to update sprint: %w",
				err,
			)
		}

		return result, nil
	}

	// The status change and the handover are one unit of work. A sprint marked
	// Completed while its unfinished items are still attached would show the
	// wrong progress, and a second update would not repair it, because the
	// transition guard above has already been passed.
	tx, err := project_service.db.BeginTx(ctx, nil)

	if err != nil {
		return result, err
	}

	defer tx.Rollback()

	if err := project_service.repo.UpdateSprintTx(
		ctx,
		tx,
		sprint,
	); err != nil {
		return result, fmt.Errorf("failed to update sprint: %w", err)
	}

	leftovers, err := project_service.repo.UnfinishedBacklogCount(
		ctx,
		tx,
		current.ID,
	)

	if err != nil {
		return result, fmt.Errorf(
			"failed to count unfinished backlog items: %w",
			err,
		)
	}

	// Everything got done, so there is nothing to hand over and no reason to
	// open a sprint that would just sit empty.
	if leftovers == 0 {
		if err := tx.Commit(); err != nil {
			return result, err
		}

		return result, nil
	}

	target, created, err := project_service.rolloverTarget(ctx, tx, current)

	if err != nil {
		return result, err
	}

	moved, err := project_service.repo.MoveUnfinishedBacklog(
		ctx,
		tx,
		current.ID,
		target.ID,
	)

	if err != nil {
		return result, fmt.Errorf(
			"failed to move unfinished backlog items: %w",
			err,
		)
	}

	if err := tx.Commit(); err != nil {
		return result, err
	}

	result.ItemsRolledOver = moved
	result.RolloverSprintNumber = target.SprintNumber
	result.RolloverSprintCreated = created

	return result, nil
}

// rolloverTarget picks where a closing sprint's unfinished work goes: the
// project's next Planned sprint, or a freshly opened one when nothing is
// waiting. The boolean reports whether a sprint had to be created.
//
// The new sprint inherits the closing sprint's focus label, which may be empty,
// and its dates are left open for someone to fill in.
func (project_service *ProjectServices) rolloverTarget(
	ctx context.Context,
	tx *sql.Tx,
	closing *entities.Sprint,
) (*entities.Sprint, bool, error) {
	target, err := project_service.repo.NextPlannedSprint(
		ctx,
		tx,
		closing.ProjectID,
	)

	if err != nil {
		return nil, false, fmt.Errorf(
			"failed to find the next planned sprint: %w",
			err,
		)
	}

	if target != nil {
		return target, false, nil
	}

	number, err := project_service.repo.NextSprintNumberTx(
		ctx,
		tx,
		closing.ProjectID,
	)

	if err != nil {
		return nil, false, fmt.Errorf(
			"failed to work out the next sprint number: %w",
			err,
		)
	}

	carried := entities.Sprint{
		SprintNumber: number,
		ProjectID:    closing.ProjectID,
		WorkType:     closing.WorkType,
		Name:         fmt.Sprintf("Sprint %d carry-over", number),
		Priority:     closing.Priority,
		Status:       SprintStatusPlanned,
	}

	sprintID, err := project_service.repo.CreateSprint(ctx, tx, carried)

	if err != nil {
		return nil, false, fmt.Errorf(
			"failed to open a sprint for the carried over work: %w",
			err,
		)
	}

	carried.ID = sprintID

	return &carried, true, nil
}

func (project_service *ProjectServices) DeleteSprintService(
	ctx context.Context,
	id string,
) error {

	if err := project_service.repo.DeleteSprint(
		ctx,
		id,
	); err != nil {
		return fmt.Errorf(
			"failed to delete sprint: %w",
			err,
		)
	}

	return nil
}
