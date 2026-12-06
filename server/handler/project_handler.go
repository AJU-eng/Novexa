package handler

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"

	"myapp/entities"
	"myapp/services"

	"github.com/go-chi/chi/v5"
)

type ProjectHandler struct {
	service *services.ProjectServices
}

func NewProjectHandler(
	service *services.ProjectServices,
) *ProjectHandler {
	return &ProjectHandler{
		service: service,
	}
}

func respondJSON(
	w http.ResponseWriter,
	statusCode int,
	data interface{},
) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)

	json.NewEncoder(w).Encode(data)
}

func respondError(
	w http.ResponseWriter,
	statusCode int,
	message string,
) {
	respondJSON(w, statusCode, map[string]interface{}{
		"success": false,
		"message": message,
	})
}

// serviceErrorStatus separates a rejected payload from a database failure, so
// a blank required field or a missing row reads as a 400 instead of a server
// error.
func serviceErrorStatus(err error) int {
	if errors.Is(err, services.ErrInvalidProject) ||
		errors.Is(err, services.ErrInvalidSprint) ||
		errors.Is(err, services.ErrInvalidBacklog) ||
		errors.Is(err, services.ErrWorkTypeInUse) ||
		errors.Is(err, sql.ErrNoRows) ||
		strings.Contains(err.Error(), "not found") {
		return http.StatusBadRequest
	}

	return http.StatusInternalServerError
}

func (h *ProjectHandler) CreateProject(w http.ResponseWriter, r *http.Request) {

	var project entities.Project

	err := json.NewDecoder(r.Body).Decode(&project)
	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	message, err := h.service.CreateProjectService(
		r.Context(),
		project,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"success": true,
		"message": message,
	})
}

func (h *ProjectHandler) DisplayProjects(w http.ResponseWriter, r *http.Request) {

	projects, err := h.service.DisplayProjectService(r.Context())

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    projects,
	})
}

func (h *ProjectHandler) UpdateProject(w http.ResponseWriter, r *http.Request) {

	var project entities.Project

	err := json.NewDecoder(r.Body).Decode(&project)
	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	err = h.service.UpdateProjectService(
		r.Context(),
		project,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "project updated successfully",
	})
}

func (h *ProjectHandler) DeleteProject(w http.ResponseWriter, r *http.Request) {

	var request struct {
		ID string `json:"id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	if request.ID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"project id is required",
		)
		return
	}

	err := h.service.DeleteProjectService(
		r.Context(),
		request.ID,
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "project deleted successfully",
	})
}

func (h *ProjectHandler) GetProjectMembers(w http.ResponseWriter, r *http.Request) {

	projectID := chi.URLParam(r, "projectID")

	if projectID == "" {
		projectID = r.URL.Query().Get("project_id")
	}

	if projectID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"project id is required",
		)
		return
	}

	members, err := h.service.GetProjectMembersService(
		r.Context(),
		projectID,
	)

	if err != nil {
		statusCode := serviceErrorStatus(err)

		if strings.Contains(err.Error(), "not found") {
			statusCode = http.StatusNotFound
		}

		respondError(w, statusCode, err.Error())

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    members,
	})
}

func (h *ProjectHandler) AddProjectMembers(w http.ResponseWriter, r *http.Request) {

	var request struct {
		ProjectID   string   `json:"project_id"`
		EmployeeIDs []string `json:"employee_ids"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	if request.ProjectID == "" {
		request.ProjectID = chi.URLParam(r, "projectID")
	}

	if request.ProjectID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"project id is required",
		)
		return
	}

	if len(request.EmployeeIDs) == 0 {
		respondError(
			w,
			http.StatusBadRequest,
			"at least one employee id is required",
		)
		return
	}

	added, err := h.service.AddProjectMembersService(
		r.Context(),
		request.ProjectID,
		request.EmployeeIDs,
	)

	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			err.Error(),
		)
		return
	}

	message := "members added to the project"

	if added == 0 {
		message = "the selected employees are already on this project"
	} else if added == 1 {
		message = "1 member added to the project"
	} else {
		message = fmt.Sprintf("%d members added to the project", added)
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"added":   added,
		"message": message,
	})
}

func (h *ProjectHandler) RemoveProjectMember(w http.ResponseWriter, r *http.Request) {

	var request struct {
		ProjectID  string `json:"project_id"`
		EmployeeID string `json:"employee_id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	if request.ProjectID == "" {
		request.ProjectID = chi.URLParam(r, "projectID")
	}

	if request.EmployeeID == "" {
		request.EmployeeID = chi.URLParam(r, "employeeID")
	}

	if request.ProjectID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"project id is required",
		)
		return
	}

	if request.EmployeeID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"employee id is required",
		)
		return
	}

	err := h.service.RemoveProjectMemberService(
		r.Context(),
		request.ProjectID,
		request.EmployeeID,
	)

	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "member removed from the project",
	})
}

func (h *ProjectHandler) CreateWorkType(w http.ResponseWriter, r *http.Request) {

	var workType entities.WorkType

	err := json.NewDecoder(r.Body).Decode(&workType)
	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	err = h.service.CreateWorkTypeService(
		r.Context(),
		workType,
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"success": true,
		"message": "work type created successfully",
	})
}

func (h *ProjectHandler) GetWorkTypeByID(w http.ResponseWriter, r *http.Request) {

	id := r.URL.Query().Get("id")

	if id == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"work type id is required",
		)
		return
	}

	workType, err := h.service.GetWorkTypeByIDService(
		r.Context(),
		id,
	)

	if err != nil {
		respondError(
			w,
			http.StatusNotFound,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    workType,
	})
}

func (h *ProjectHandler) GetAllWorkTypes(w http.ResponseWriter, r *http.Request) {

	workTypes, err := h.service.GetAllWorkTypesService(
		r.Context(),
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    workTypes,
	})
}

func (h *ProjectHandler) UpdateWorkType(w http.ResponseWriter, r *http.Request) {

	var workType entities.WorkType

	err := json.NewDecoder(r.Body).Decode(&workType)
	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	err = h.service.UpdateWorkTypeService(
		r.Context(),
		workType,
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "work type updated successfully",
	})
}

func (h *ProjectHandler) DeleteWorkType(w http.ResponseWriter, r *http.Request) {

	var request struct {
		ID string `json:"id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	if request.ID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"work type id is required",
		)
		return
	}

	err := h.service.DeleteWorkTypeService(
		r.Context(),
		request.ID,
	)

	if err != nil {
		statusCode := http.StatusInternalServerError

		if errors.Is(err, services.ErrWorkTypeInUse) {
			statusCode = http.StatusBadRequest
		}

		respondError(w, statusCode, err.Error())

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "work type deleted successfully",
	})
}

func (h *ProjectHandler) CreateBacklog(w http.ResponseWriter, r *http.Request) {

	var backlog entities.ProductBacklog

	err := json.NewDecoder(r.Body).Decode(&backlog)
	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	err = h.service.CreateBacklogService(
		r.Context(),
		backlog,
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"success": true,
		"message": "backlog created successfully",
	})
}

func (h *ProjectHandler) GetBacklogByID(w http.ResponseWriter, r *http.Request) {

	id := r.URL.Query().Get("id")

	if id == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"backlog id is required",
		)
		return
	}

	backlog, err := h.service.GetBacklogByIDService(
		r.Context(),
		id,
	)

	if err != nil {
		respondError(
			w,
			http.StatusNotFound,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    backlog,
	})
}

func (h *ProjectHandler) GetAllBacklog(w http.ResponseWriter, r *http.Request) {

	backlogs, err := h.service.GetAllBacklogService(
		r.Context(),
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    backlogs,
	})
}

func (h *ProjectHandler) UpdateBacklog(w http.ResponseWriter, r *http.Request) {

	var backlog entities.ProductBacklog

	err := json.NewDecoder(r.Body).Decode(&backlog)
	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	err = h.service.UpdateBacklogService(
		r.Context(),
		backlog,
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "backlog updated successfully",
	})
}

func (h *ProjectHandler) DeleteBacklog(w http.ResponseWriter, r *http.Request) {

	var request struct {
		ID string `json:"id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)
		return
	}

	if request.ID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"backlog id is required",
		)
		return
	}

	err := h.service.DeleteBacklogService(
		r.Context(),
		request.ID,
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "backlog deleted successfully",
	})
}

func (h *ProjectHandler) GetWorkTypeUsage(w http.ResponseWriter, r *http.Request) {

	usage, err := h.service.GetWorkTypeUsageService(
		r.Context(),
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    usage,
	})
}

func (h *ProjectHandler) GetNextSprintNumber(w http.ResponseWriter, r *http.Request) {

	projectID := chi.URLParam(r, "projectID")

	if projectID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"project id is required",
		)

		return
	}

	next, err := h.service.NextSprintNumberService(
		r.Context(),
		projectID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success":       true,
		"sprint_number": next,
	})
}

func (h *ProjectHandler) CreateSprint(w http.ResponseWriter, r *http.Request) {

	var sprint entities.Sprint

	err := json.NewDecoder(r.Body).Decode(&sprint)

	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	result, err := h.service.CreateSprintService(
		r.Context(),
		sprint,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	// The claimed count is part of the message, not just the payload, because
	// a sprint silently swallowing queued work is the part worth noticing.
	message := fmt.Sprintf(
		"sprint %d created successfully",
		result.SprintNumber,
	)

	if result.ItemsClaimed > 0 {
		message = fmt.Sprintf(
			"sprint %d created successfully with %d backlog item(s)",
			result.SprintNumber,
			result.ItemsClaimed,
		)
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success":       true,
		"message":       message,
		"sprint_number": result.SprintNumber,
		"items_claimed": result.ItemsClaimed,
	})
}

func (h *ProjectHandler) GetSprintByID(w http.ResponseWriter, r *http.Request) {

	id := chi.URLParam(r, "sprintID")

	if id == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"sprint id is required",
		)

		return
	}

	sprint, err := h.service.GetSprintByIDService(
		r.Context(),
		id,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    sprint,
	})
}

func (h *ProjectHandler) GetAllSprints(w http.ResponseWriter, r *http.Request) {

	sprints, err := h.service.GetAllSprintsService(
		r.Context(),
	)

	if err != nil {
		respondError(
			w,
			http.StatusInternalServerError,
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    sprints,
	})
}

// GetSprintsForEmployee returns the sprints one employee is involved in. This is
// the read behind the task board: an engineer's board is their own sprints, not
// the whole company's.
func (h *ProjectHandler) GetSprintsForEmployee(w http.ResponseWriter, r *http.Request) {

	employeeID := chi.URLParam(r, "employeeID")

	sprints, err := h.service.GetSprintsForEmployeeService(
		r.Context(),
		employeeID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    sprints,
	})
}

func (h *ProjectHandler) UpdateSprint(w http.ResponseWriter, r *http.Request) {

	var sprint entities.Sprint

	err := json.NewDecoder(r.Body).Decode(&sprint)

	if err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	if sprint.ID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"sprint id is required",
		)

		return
	}

	result, err := h.service.UpdateSprintService(
		r.Context(),
		sprint,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	// Closing a sprint hands its unfinished work to a successor, so the
	// response says where it went. Silently completing a sprint that still owns
	// pending items would look like data loss.
	message := "sprint updated successfully"

	if result.ItemsRolledOver > 0 {
		message = fmt.Sprintf(
			"sprint completed successfully, %d unfinished item(s) moved to sprint %d",
			result.ItemsRolledOver,
			result.RolloverSprintNumber,
		)

		if result.RolloverSprintCreated {
			message += " (newly opened)"
		}
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success":                 true,
		"message":                 message,
		"items_rolled_over":       result.ItemsRolledOver,
		"rollover_sprint_number":  result.RolloverSprintNumber,
		"rollover_sprint_created": result.RolloverSprintCreated,
	})
}

// GetUnclaimedBacklog backs the "X items will be added" hint on the sprint
// form. It is a read, so an unknown project is still worth an error: it means
// the form is pointed at something that no longer exists.
func (h *ProjectHandler) GetUnclaimedBacklog(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectID")

	if projectID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"project id is required",
		)

		return
	}

	total, err := h.service.UnclaimedBacklogCountService(
		r.Context(),
		projectID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    total,
	})
}

// UpdateBacklogAssignment files a backlog item under a sprint, or takes it back
// out to the unassigned pool when sprint_id is blank. It is the move behind the
// sprint picker in the detail view, and it deliberately does not accept the
// item's other fields so a move cannot quietly change a title or a status.
func (h *ProjectHandler) UpdateBacklogAssignment(w http.ResponseWriter, r *http.Request) {

	var request struct {
		ID       string `json:"id"`
		SprintID string `json:"sprint_id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	backlog, err := h.service.UpdateBacklogAssignmentService(
		r.Context(),
		request.ID,
		request.SprintID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "backlog item moved successfully",
		"data":    backlog,
	})
}

// UpdateBacklogStatus moves a task to another column on the kanban board. It is
// kept apart from UpdateBacklog for the same reason the sprint move is: a drag
// between columns should not be able to rewrite the item's other fields.
func (h *ProjectHandler) UpdateBacklogStatus(w http.ResponseWriter, r *http.Request) {

	var request struct {
		ID     string `json:"id"`
		Status string `json:"status"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	backlog, err := h.service.UpdateBacklogStatusService(
		r.Context(),
		request.ID,
		request.Status,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "task moved successfully",
		"data":    backlog,
	})
}

// MoveBacklogsToSprint files a whole selection of backlog items under one sprint
// in a single call. The backlog view selects tasks and assigns them, so this
// saves one request per task and validates the selection as a batch.
func (h *ProjectHandler) MoveBacklogsToSprint(w http.ResponseWriter, r *http.Request) {

	var request struct {
		IDs      []string `json:"ids"`
		SprintID string   `json:"sprint_id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	if len(request.IDs) == 0 {
		respondError(
			w,
			http.StatusBadRequest,
			"at least one backlog item is required",
		)

		return
	}

	moved, err := h.service.MoveBacklogsToSprintService(
		r.Context(),
		request.IDs,
		request.SprintID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	sprintID := strings.TrimSpace(request.SprintID)

	message := fmt.Sprintf("%d backlog item(s) moved", moved)

	if sprintID == "" {
		message = fmt.Sprintf(
			"%d backlog item(s) returned to the backlog",
			moved,
		)
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"moved":   moved,
		"message": message,
	})
}

// GetSprintWorkTypes backs the breakdown at the top of the sprint detail view.
// A sprint holds items of every work type, so this is what the view shows
// instead of the sprint's single optional focus label.
func (h *ProjectHandler) GetSprintWorkTypes(w http.ResponseWriter, r *http.Request) {
	sprintID := chi.URLParam(r, "sprintID")

	if sprintID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"sprint id is required",
		)

		return
	}

	counts, err := h.service.GetSprintWorkTypeBreakdownService(
		r.Context(),
		sprintID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    counts,
	})
}

// GetSprintMembers reports who is working on a sprint.
func (h *ProjectHandler) GetSprintMembers(w http.ResponseWriter, r *http.Request) {
	sprintID := chi.URLParam(r, "sprintID")

	if sprintID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"sprint id is required",
		)

		return
	}

	members, err := h.service.GetSprintMembersService(
		r.Context(),
		sprintID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    members,
	})
}

// AddSprintMembers puts people on a sprint. Everyone has to already be on the
// sprint's project team, so the service can reject an unknown employee and
// answer 400 with the ids rather than failing on the foreign key.
func (h *ProjectHandler) AddSprintMembers(w http.ResponseWriter, r *http.Request) {

	var request struct {
		SprintID    string   `json:"sprint_id"`
		EmployeeIDs []string `json:"employee_ids"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	sprintID := request.SprintID

	if sprintID == "" {
		sprintID = chi.URLParam(r, "sprintID")
	}

	if sprintID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"sprint id is required",
		)

		return
	}

	if len(request.EmployeeIDs) == 0 {
		respondError(
			w,
			http.StatusBadRequest,
			"at least one employee id is required",
		)

		return
	}

	added, err := h.service.AddSprintMembersService(
		r.Context(),
		sprintID,
		request.EmployeeIDs,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	message := "member added to the sprint"

	switch added {
	case 0:
		message = "members already on the sprint"
	case 1:
	default:
		message = fmt.Sprintf("%d members added to the sprint", added)
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"added":   added,
		"message": message,
	})
}

// RemoveSprintMember takes one person off a sprint.
func (h *ProjectHandler) RemoveSprintMember(w http.ResponseWriter, r *http.Request) {

	var request struct {
		SprintID   string `json:"sprint_id"`
		EmployeeID string `json:"employee_id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	sprintID := request.SprintID

	if sprintID == "" {
		sprintID = chi.URLParam(r, "sprintID")
	}

	employeeID := request.EmployeeID

	if employeeID == "" {
		employeeID = chi.URLParam(r, "employeeID")
	}

	if sprintID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"sprint id is required",
		)

		return
	}

	if employeeID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"employee id is required",
		)

		return
	}

	err := h.service.RemoveSprintMemberService(
		r.Context(),
		sprintID,
		employeeID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "member removed from the sprint",
	})
}

func (h *ProjectHandler) DeleteSprint(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID string `json:"id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(
			w,
			http.StatusBadRequest,
			"invalid request body",
		)

		return
	}

	if request.ID == "" {
		respondError(
			w,
			http.StatusBadRequest,
			"sprint id is required",
		)

		return
	}

	err := h.service.DeleteSprintService(
		r.Context(),
		request.ID,
	)

	if err != nil {
		respondError(
			w,
			serviceErrorStatus(err),
			err.Error(),
		)

		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "sprint deleted successfully",
	})
}
