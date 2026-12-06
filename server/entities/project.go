package entities

import "time"

type Project struct {
	ID               string   `json:"id"`
	Name             string   `json:"name"`
	Description      string   `json:"description"`
	ClientID         string   `json:"client_id"`
	StartDate        string   `json:"start_date"`
	ExpectedDeadLine string   `json:"expectedDead_line"`
	ActualCompletion string   `json:"actual_completion"`
	Status           string   `json:"status"`
	Budget           string   `json:"budget"`
	Priority         string   `json:"priority"`
	Progress         string   `json:"progress"`
	Employees        []string `json:"employees"`
}

type DisplayProject struct {
	ID               string   `json:"id"`
	Name             string   `json:"name"`
	ClientID         string   `json:"client_id"`
	StartDate        string   `json:"start_date"`
	ExpectedDeadLine string   `json:"expectedDead_line"`
	Status           string   `json:"status"`
	Priority         string   `json:"priority"`
	EmployeeNames    []string `json:"employees"`
}

type ProjectMembers struct {
	ID         string    `json:"id"`
	ProjectID  string    `json:"project_id"`
	EmpID      string    `json:"employee_id"`
	AssignedAt time.Time `json:"assigned_at"`
}

// ProjectMember is the read model for the team of a project. It carries the
// project_members row together with the employee details the UI needs so the
// team can be managed without a second round trip.
type ProjectMember struct {
	ProjectID       string    `json:"project_id"`
	EmployeeID      string    `json:"employee_id"`
	Name            string    `json:"name"`
	Email           string    `json:"email"`
	PhoneNumber     string    `json:"phone_number"`
	Photo           string    `json:"photo"`
	Department      string    `json:"department"`
	Designation     string    `json:"designation"`
	AssignedAt      time.Time `json:"assigned_at"`
	AlreadyAssigned bool      `json:"already_assigned"`
}

// SprintMembers is the write model for putting an employee on a sprint.
type SprintMembers struct {
	ID         string    `json:"id"`
	SprintID   string    `json:"sprint_id"`
	EmpID      string    `json:"employee_id"`
	AssignedAt time.Time `json:"assigned_at"`
}

// SprintMember is the read model for a sprint's team, mirroring ProjectMember so
// the same team UI can render either. It carries the sprint_members row together
// with the employee details the panel needs, so managing a sprint's people does
// not cost a second round trip.
type SprintMember struct {
	SprintID    string    `json:"sprint_id"`
	EmployeeID  string    `json:"employee_id"`
	Name        string    `json:"name"`
	Email       string    `json:"email"`
	PhoneNumber string    `json:"phone_number"`
	Photo       string    `json:"photo"`
	Department  string    `json:"department"`
	Designation string    `json:"designation"`
	AssignedAt  time.Time `json:"assigned_at"`
}

type WorkType struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// ProductBacklog is one queued work item. SprintID is the sprint currently
// working on it: empty means the item is still in the unassigned pool and the
// next sprint created for its project will claim it. SprintNumber is filled in
// on reads only, from the joined sprint row, so the backlog list can show
// "Sprint 2" without the client resolving it.
type ProductBacklog struct {
	ID           string    `json:"id"`
	ProjectID    string    `json:"project_id"`
	WorkType     string    `json:"work_type"`
	SprintID     string    `json:"sprint_id"`
	SprintNumber *int      `json:"sprint_number"`
	Title        string    `json:"title"`
	Status       string    `json:"status"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// SprintItemCount is the per status breakdown of the backlog items sitting in
// one sprint, which is what the sprint list shows as its progress.
type SprintItemCount struct {
	SprintID string `json:"sprint_id"`
	Status   string `json:"status"`
	Total    int    `json:"total"`
}

// Sprint is a numbered time box inside a project, holding backlog items the way
// a Jira sprint holds issues. SprintNumber is assigned by the server as the next
// value for that project and is never chosen by the caller, which is what the
// unique (project_id, sprint_number) constraint enforces. Dates are kept as text
// for the same reason as on Project.
//
// WorkType is an optional focus label, not a rule: a sprint holds items of every
// work type, and a new sprint claims the project's whole unassigned backlog
// whatever this is set to. ItemTotal and ItemDone are filled in on reads only:
// they count the backlog items assigned to this sprint so the UI can show its
// progress.
type Sprint struct {
	ID           string    `json:"id"`
	SprintNumber int       `json:"sprint_number"`
	ProjectID    string    `json:"project_id"`
	WorkType     string    `json:"work_type"`
	Name         string    `json:"name"`
	Priority     string    `json:"priority"`
	StartDate    string    `json:"start_date"`
	EndDate      string    `json:"end_date"`
	Status       string    `json:"status"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
	ItemTotal    int       `json:"item_total"`
	ItemDone     int       `json:"item_done"`
}

// SprintWorkTypeCount is one work type's share of a sprint, so a sprint holding
// several kinds of work can show what it is actually made of instead of a single
// label that only describes part of it.
type SprintWorkTypeCount struct {
	WorkTypeID   string `json:"work_type_id"`
	WorkTypeName string `json:"work_type_name"`
	Total        int    `json:"total"`
	Done         int    `json:"done"`
}
