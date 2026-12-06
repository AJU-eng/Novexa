package entities

import "database/sql"

type Employee struct {
	Id              string `json:"id"`
	Photo           string `json:"photo"`
	F_name          string `json:"f_name"`
	M_name          string `json:"m_name"`
	L_name          string `json:"l_name"`
	Number          string `json:"number"`
	Email           string `json:"email"`
	DateofBirth     string `json:"dob"`
	Gender          string `json:"gender"`
	MartialStatus   string `json:"martial_status"`
	Joining_date    string `json:"joining_date"`
	Employment_type string `json:"employment_type"`
	Password        string `json:"password"`
	DesignationID   string `json:"desgination_id"`
	DepartmentID    string `json:"department_id"`
	Salary          string `json:"salary"`
	Status          string `json:"status"`

	EmgContactDetails EmgContact `json:"emg_contact"`
	Address_Line1     string     `json:"address_line1"`
	Address_Line2     string     `json:"address_line2"`
	City              string     `json:"city"`
	State             string     `json:"state"`
	Pin               string     `json:"pin"`
	Country           string     `json:"country"`
}

type EmpLog struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type PasswordConfirm struct {
	Id       string `json:"user_id"`
	Password string `json:"password"`
}

type EmpSuccessLogin struct {
	Id       string
	Photo    string
	FName    string
	MName    string
	LName    string
	Password string
	Role     string
}

type EmgContact struct {
	Id                 string `json:"id"`
	EmpId              string `json:"emp_id"`
	Emg_contact_name   string `json:"contact_name"`
	Emg_contact_number string `json:"contact_number"`
	Alt_phoneNumber    string `json:"alt_number"`
	BloodGroup         string `json:"blood_group"`
	Nationality        string `json:"nationality"`
}

type EmpBank struct {
	Id        string `json:"id"`
	Emp_id    string `json:"emp_id"`
	Acc_no    string `json:"acc_no"`
	Ifsc_code string `json:"ifsc_code"`
	Bank_name string `json:"bank_name"`
	Acc_type  string `json:"acc_type"`
}

type CreateRes struct {
	Id          string `json:"id"`
	Name        string `json:"name"`
	Designation string `json:"designation"`
}

type TaxComp struct {
	Id    string `json:"id"`
	EmpId string `json:"emp_id"`

	Uan_no  string `json:"uan_no"`
	Esic_no string `json:"esic_no"`
}

type EmpDocu struct {
	Id      string `json:"id"`
	EmpId   string `json:"emp_id"`
	DocType string `json:"doc_type"`
	FileUrl string `json:"file_url"`
}

type EmployeeRequest struct {
	PersonalDetails Employee
	BankDetails     EmpBank
	DocumentDetails []EmpDocu
	TaxDetails      TaxComp
}

type GetEmployees struct {
	Id           string `json:"id"`
	Photo        string `json:"photo"`
	F_name       string `json:"f_name"`
	M_name       string `json:"M_name"`
	L_name       string `json:"L_name"`
	PhoneNumber  string `json:"phone_number"`
	Email        string `json:"email"`
	Department   string `json:"department"`
	Designation  string `json:"designation"`
	Status       string `json:"status"`
	Joining_Date string `json:"joining_date"`
}

type AttendanceDashboard struct {
	Check_in  sql.NullString `json:"check_in"`
	Check_out sql.NullString `json:"check_out"`
}

type Attendance struct {
	Id               string `json:"id"`
	EmpId            string `json:"emp_id"`
	Check_in         string `json:"check_in"`
	Check_out        string `json:"check_out"`
	Latitude         string `json:"latitude"`
	Longitude        string `json:"longitude"`
	CurrentTimestamp string `json:"current_timestamp"`
}

type AttendanceRegisterResponse struct {
	AttendanceID string `json:"attendance_id"`
	CheckOut     string `json:"check_out"`
	CheckIn      string `json:"check_in"`
}

type PunchCred struct {
	EmpId    string `json:"emp_id"`
	Date     string `json:"date"`
	Punchin  bool   `json:"punch_in"`
	Punchout bool   `json:"punch_out"`
}

type AttendanceDisplay struct {
	Id             string         `json:"id"`
	EmpId          string         `json:"empd_id"`
	Department     string         `json:"department"`
	Photo          string         `json:"photo"`
	Fname          string         `json:"empFname"`
	Mname          string         `json:"empMname"`
	Lname          string         `json:"empLname"`
	AttendanceDate string         `json:"attendance_date"`
	CheckIn        sql.NullString `json:"check_in"`
	Checkout       sql.NullString `json:"check_out"`
	Status         string         `json:"status"`
	Latitude       sql.NullString `json:"latitude"`
	Longitude      sql.NullString `json:"longitude"`
}

type AttendanceLog struct {
	// One row per calendar day from the employee's joining date onwards, so a
	// day with no punch is still answered, as ABSENT, instead of going missing.
	Date      string `json:"date"`
	Check_in  string `json:"check_in"`
	Check_out string `json:"check_out"`
	Status    string `json:"status"`
}

type LeaveType struct {
	Id   string `json:"id"`
	Type string `json:"type"`
}

type LeaveRequest struct {
	Id           string `json:"id"`
	Emp_id       string `json:"emp_id"`
	LeaveType_id string `json:"leavetype_id"`
	FromDate     string `json:"from_date"`
	ToDate       string `json:"to_date"`
	IsHalf_day   bool   `json:"is_half_day"`
	Status       string `json:"status"`
	Reason       string `json:"reason"`
}

type ApprovedBy struct {
	Id     string `json:"id"`
	EmpdId string `json:"emp_id"`
	Status string `json:"status"`
}
type RejectedBy struct {
	Id     string `json:"id"`
	EmpdId string `json:"emp_id"`
	Status string `json:"status"`
	Reason string `json:"reason"`
}

type LeaveStatsData struct {
	ApprovedOnThisMonth string `json:"approvedOnThisMonth"`
	RejectedOnThisMonth string `json:"rejectedOnThisMonth"`
	LeavesToday         string `json:"leavesToday"`
}

type PendingLeave struct {
	LeaveType string `json:"leave_type"`
	FromDate  string `json:"from_date"`
	ToDate    string `json:"to_date"`
	Status    string `json:"status"`
}

// MyLeave is one row of the requesting employee's own leave list. Every column
// is cast to text in the query so the client receives "2026-09-07" and "05:48 PM"
// style strings; a sql.NullTime would reach the browser as a {"Time":...,"Valid":...}
// object, which is what made the HR rejection reason unreadable.
type MyLeave struct {
	Id              string `json:"id"`
	LeaveType       string `json:"leave_type"`
	FromDate        string `json:"from_date"`
	ToDate          string `json:"to_date"`
	IsHalfDay       bool   `json:"is_half_day"`
	// Days is worked out by the query, because a half day is half a day and the
	// browser would otherwise have to repeat that rule to label a row.
	Days            float64 `json:"days"`
	Status          string  `json:"status"`
	Reason          string  `json:"reason"`
	RejectionReason string  `json:"rejection_reason"`
	DecidedBy       string  `json:"decided_by"`
	DecidedAt       string  `json:"decided_at"`
	CreatedAt       string  `json:"created_at"`
}

type LeaveDisplay struct {
	Id         string `json:"id"`
	EmployeeId string `json:"employee_id"`
	Photo      string `json:"photo"`
	F_name     string `json:"f_name"`
	M_name     string `json:"m_name"`
	L_name     string `json:"l_name"`
	Department string `json:"department"`
	Leave_type string `json:"leave_type"`
	FromDate   string `json:"from_date"`
	ToDate     string `json:"to_date"`
	IsHalfDay  bool   `json:"is_half_day"`
	Status     string `json:"status"`
	// reason, rejection_reason and the decision maker names are all nullable
	// columns. They used to be scanned into sql.NullString, which has no
	// MarshalJSON and therefore reached the client as
	// {"String":"...","Valid":true} instead of the text, and reason was scanned
	// into a plain string, which failed the entire row on a NULL. The query
	// coalesces them and they are read as strings here.
	Reason            string `json:"reason"`
	RejectReason      string `json:"reject_reason"`
	ApprovedFirstName string `json:"approver_firstName"`
	ApprovedLastName  string `json:"approver_lastName"`
	RejectedFirstName string `json:"rejecter_firstName"`
	RejectedLastName  string `json:"rejecter_lastName"`
}

type FetchEmployees struct {
	Id   string `json:"id"`
	Name string `json:"name"`
}
