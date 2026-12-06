package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"log"
	"myapp/entities"
	"strconv"
)

type DBTX interface {
	ExecContext(ctx context.Context, query string, args ...any) (sql.Result, error)
	QueryContext(ctx context.Context, query string, args ...any) (*sql.Rows, error)
	QueryRowContext(ctx context.Context, query string, args ...any) *sql.Row
}

type PostgresEmployeeRepo struct {
	db DBTX
}

func NewEmployeeRepository(db DBTX) *PostgresEmployeeRepo {
	return &PostgresEmployeeRepo{
		db: db,
	}
}

type EmployeeRepository interface {
	Create(ctx context.Context, emp entities.Employee) (entities.CreateRes, error)

	ReadAll(ctx context.Context) ([]entities.GetEmployees, error)

	Read(ctx context.Context, emp_id string) (entities.Employee, error)

	Update(ctx context.Context, emp entities.Employee) error

	SuspendEmployee(ctx context.Context, emp_id string) error

	AttendanceCreate(ctx context.Context, attendance entities.Attendance) (entities.AttendanceRegisterResponse, error)

	AttendanceUpdate(ctx context.Context, attendance entities.Attendance) (entities.AttendanceRegisterResponse, error)

	AttendanceRowExistCheck(ctx context.Context, attendance_id string) (bool, error)

	AttendanceIDCheckoutCheck(ctx context.Context, attendance_id *string) (bool, error)

	AttendanceDashboard(ctx context.Context, emp_id string) (entities.AttendanceDashboard, error)

	AttendanceDisplay(ctx context.Context) ([]entities.AttendanceDisplay, error)

	AttendanceLog(ctx context.Context, emp_id string) ([]entities.AttendanceLog, error)

	LeaveTypeCreate(ctx context.Context, leave_type entities.LeaveType) error

	LeaveTypesRead(ctx context.Context) ([]entities.LeaveType, error)

	LeaveTypesUpdate(ctx context.Context, leave_type entities.LeaveType) error

	LeaveTypeRead(ctx context.Context, leaveType_id string) (entities.LeaveType, error)

	LeaveTypeDelete(ctx context.Context, leaveType_id string) error

	// LeaveRequest returns the id the database generated, so the caller can tell
	// the employee which request was filed.
	LeaveRequest(ctx context.Context, leaveRequest entities.LeaveRequest) (string, error)

	// Both of these report whether a row was actually changed, so a second
	// decision on an already decided leave can be refused instead of silently
	// overwriting the first decision.
	LeaveApprove(ctx context.Context, leave_approve entities.ApprovedBy) (bool, error)

	LeaveReject(ctx context.Context, leave_reject entities.RejectedBy) (bool, error)

	// HasOverlappingLeave guards against filing leave on top of leave that is
	// still pending or already approved.
	HasOverlappingLeave(ctx context.Context, emp_id string, from_date string, to_date string) (bool, error)

	// MyLeaves is the requesting employee's own list, every status, including the
	// rejection reason.
	MyLeaves(ctx context.Context, emp_id string) ([]entities.MyLeave, error)

	LeaveDisplay(ctx context.Context) ([]entities.LeaveDisplay, error)

	LeaveStatsCardData(ctx context.Context) (entities.LeaveStatsData, error)

	Login(ctx context.Context, emp_login entities.EmpLog) (entities.EmpSuccessLogin, error)

	PassVerify(ctx context.Context, empReq entities.PasswordConfirm) (string, error)

	ChangePass(ctx context.Context, empReq entities.PasswordConfirm) error

	PunchInCheck(ctx context.Context, punch_cred entities.PunchCred) (bool, error)
	PunchOutCheck(ctx context.Context, punch_cred entities.PunchCred) (bool, error)
	PendingLeave(ctx context.Context, emp_id string) ([]entities.PendingLeave, error)

	FetchEmp(ctx context.Context) ([]entities.FetchEmployees, error)
}

func (r *PostgresEmployeeRepo) GenerateEmployeeCode(ctx context.Context) (string, error) {
	var lastID string

	err := r.db.QueryRowContext(ctx, `
		SELECT id
		FROM employees
		WHERE id LIKE 'NVX%'
		ORDER BY id DESC
		LIMIT 1
	`).Scan(&lastID)

	if err == sql.ErrNoRows {
		return "NVX00001", nil
	}

	if err != nil {
		return "", err
	}

	num, err := strconv.Atoi(lastID[3:])
	if err != nil {
		return "", err
	}

	for {
		num++

		newID := fmt.Sprintf("NVX%05d", num)

		var exists bool

		err := r.db.QueryRowContext(
			ctx,
			`SELECT EXISTS(SELECT 1 FROM employees WHERE id = $1)`,
			newID,
		).Scan(&exists)

		if err != nil {
			return "", err
		}

		if !exists {
			return newID, nil
		}
	}
}

func (r *PostgresEmployeeRepo) Login(ctx context.Context, emp_log entities.EmpLog) (entities.EmpSuccessLogin, error) {
	query := `select e.id,e.photo,e.first_name,e.middle_name,e.last_name,e.password,d.name from employees e JOIN  designations d on e.designation=d.id   where email=$1`

	var emp_success_login entities.EmpSuccessLogin

	err := r.db.QueryRowContext(ctx, query, emp_log.Email).Scan(&emp_success_login.Id, &emp_success_login.Photo, &emp_success_login.FName, &emp_success_login.MName, &emp_success_login.LName, &emp_success_login.Password, &emp_success_login.Role)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return entities.EmpSuccessLogin{}, errors.New("user not found")
		}
		log.Println(err)
		return entities.EmpSuccessLogin{}, err
	}

	return emp_success_login, nil

}

func (emp_repo *PostgresEmployeeRepo) Create(ctx context.Context, emp entities.Employee) (entities.CreateRes, error) {

	query := `WITH inserted AS (
    INSERT INTO employees (
        id,
        photo,
        first_name,
        middle_name,
        last_name,
        phone_number,
        password,
        email,
        designation,
        department,
        salary,
        status,
        date_of_birth,
        gender,
        martial_status,
        joining_date,
        employment_type,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country
    )
    VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14,
        $15, $16, $17, $18, $19, $20,
        $21, $22, $23
    )
    RETURNING *
)
SELECT
    i.id,
    CONCAT_WS(' ', i.first_name, i.middle_name, i.last_name) AS full_name,
    d.name
FROM inserted i
JOIN designations d
    ON d.id = i.designation;`

	id, err := emp_repo.GenerateEmployeeCode(ctx)

	if err != nil {
		log.Println(err)
		return entities.CreateRes{}, err
	}

	emp.Id = id

	row := emp_repo.db.QueryRowContext(
		ctx,
		query,
		emp.Id,
		emp.Photo,
		emp.F_name,
		emp.M_name,
		emp.L_name,
		emp.Number,
		emp.Password,
		emp.Email,
		emp.DesignationID,
		emp.DepartmentID,
		emp.Salary,
		"Active",
		emp.DateofBirth,
		emp.Gender,
		emp.MartialStatus,
		emp.Joining_date,
		emp.Employment_type,
		emp.Address_Line1,
		emp.Address_Line2,
		emp.City,
		emp.State,
		emp.Pin,
		emp.Country,
	)

	var Response entities.CreateRes

	err = row.Scan(
		&Response.Id,
		&Response.Name,
		&Response.Designation,
	)

	if err != nil {
		return entities.CreateRes{}, err
	}

	return Response, nil
}

func (emp_repo *PostgresEmployeeRepo) ReadAll(ctx context.Context) ([]entities.GetEmployees, error) {

	query := `select e.id,e.photo,e.first_name,e.last_name,e.middle_name,e.phone_number,e.email,dep.name as department_name,des.name as designation_name,e.status,e.joining_date from employees e join  departments dep on e.department=dep.id join  designations des on e.designation=des.id`
	rows, err := emp_repo.db.QueryContext(ctx, query)
	if err != nil {
		log.Println(err)
		return nil, err
	}

	var employees []entities.GetEmployees

	for rows.Next() {
		var employee entities.GetEmployees

		err := rows.Scan(
			&employee.Id,
			&employee.Photo,
			&employee.F_name,
			&employee.M_name,
			&employee.L_name,
			&employee.PhoneNumber,
			&employee.Email,
			&employee.Department,
			&employee.Designation,
			&employee.Status,
			&employee.Joining_Date,
		)
		if err != nil {
			log.Println(err)
			return nil, err
		}

		employees = append(employees, employee)
	}

	return employees, nil
}

func (emp_repo *PostgresEmployeeRepo) Read(ctx context.Context, emp_id string) (entities.Employee, error) {
	query := `select e.id,
	e.photo,
	e.first_name,
	e.middle_name,
	e.last_name,
	e.email,
	dep.name as department_name,
	des.name as designation_name,
	e.status,
	e.salary,
	e.date_of_birth,
	e.gender,
	e.martial_status,
	e.joining_date,
	e.employment_type,
	e.phone_number,
	e.address_line1,
	e.address_line2,
	e.city,
	e.state,
	e.postal_code,
	e.country from employees e join  departments dep on e.department=dep.id join  designations des on e.designation=des.id where e.id=$1`

	row := emp_repo.db.QueryRowContext(ctx, query, emp_id)

	var emp entities.Employee

	err := row.Scan(
		&emp.Id,
		&emp.Photo,
		&emp.F_name,
		&emp.M_name,
		&emp.L_name,
		&emp.Email,
		&emp.DepartmentID,
		&emp.DesignationID,
		&emp.Status,
		&emp.Salary,
		&emp.DateofBirth,
		&emp.Gender,
		&emp.MartialStatus,
		&emp.Joining_date,
		&emp.Employment_type,
		&emp.Number,
		&emp.Address_Line1,
		&emp.Address_Line2,
		&emp.City,
		&emp.State,
		&emp.Pin,
		&emp.Country,
	)

	if err != nil {
		log.Println(err)
		return entities.Employee{}, err
	}

	return emp, nil

}

func (emp_repo *PostgresEmployeeRepo) Update(ctx context.Context, emp entities.Employee) error {
	query := `update employees set photo=$1,
	first_name=$2,
	middle_name=$3,
	last_name=$4,
	phone_number=$5,
	email=$6,
	designation=$7,
	department=$8,
	salary=$9,
	address_line1=$10,
	address_line2=$11,
	city=$12,
	state=$13,
	postal_code=$14,
	country=$15 where id=$16`

	_, err := emp_repo.db.ExecContext(ctx, query, emp.Photo,
		emp.F_name,
		emp.M_name,
		emp.L_name,
		emp.Number,
		emp.Email,
		emp.DesignationID,
		emp.DepartmentID,
		emp.Salary,
		emp.Address_Line1,
		emp.Address_Line2,
		emp.City,
		emp.State,
		emp.Pin,
		emp.Country,
		emp.Id)
	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (emp_repo *PostgresEmployeeRepo) SuspendEmployee(ctx context.Context, emp_id string) error {
	query := `update employees set status='SUSPENDED' where id=$1`

	_, err := emp_repo.db.ExecContext(ctx, query, emp_id)

	if err == nil {
		return err
	}

	return nil
}

// func (emp_repo *PostgresEmployeeRepo) AttendanceCheckoutExist(ctx context.Context)

func (emp_repo *PostgresEmployeeRepo) AttendanceCreate(ctx context.Context, attendance entities.Attendance) (entities.AttendanceRegisterResponse, error) {
	query := `insert into attendance (employee_id,attendance_date,check_in,latitude,longitude)
	values($1,CURRENT_DATE,$2,$3,$4) returning id,check_in`

	log.Println("create api called")
	row := emp_repo.db.QueryRowContext(ctx, query,
		attendance.EmpId,
		attendance.CurrentTimestamp,
		attendance.Latitude,
		attendance.Longitude)

	// var attendance_id string

	var attendance_register entities.AttendanceRegisterResponse

	err := row.Scan(&attendance_register.AttendanceID, &attendance_register.CheckIn)

	if err != nil {
		log.Println(err)
		return entities.AttendanceRegisterResponse{}, err
	}

	return attendance_register, nil
}

func (emp_repo *PostgresEmployeeRepo) AttendanceUpdate(ctx context.Context, attendance entities.Attendance) (entities.AttendanceRegisterResponse, error) {
	query := `update attendance set check_out=$1,latitude=$2,longitude=$3 where id=$4 returning  check_out`

	row := emp_repo.db.QueryRowContext(ctx, query,
		attendance.CurrentTimestamp,
		attendance.Latitude,
		attendance.Longitude,
		attendance.Id)

	var checkout_response entities.AttendanceRegisterResponse

	err := row.Scan(&checkout_response.CheckOut)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			// No attendance record found
			return entities.AttendanceRegisterResponse{}, nil
		}

		return entities.AttendanceRegisterResponse{}, err
	}

	return checkout_response, nil

}

func (emp_repo *PostgresEmployeeRepo) AttendanceRowExistCheck(ctx context.Context, attendnace_id string) (bool, error) {
	query := `SELECT EXISTS (
    SELECT 1
    FROM attendance
    WHERE id = $1
      AND attendance_date = CURRENT_DATE
);`
	row := emp_repo.db.QueryRowContext(ctx, query, attendnace_id)

	var exists bool

	err := row.Scan(&exists)

	if err != nil {
		log.Println(err, "here the error is")
		return false, err
	}

	return exists, nil
}

func (emp_repo *PostgresEmployeeRepo) AttendanceDashboard(ctx context.Context, emp_id string) (entities.AttendanceDashboard, error) {
	query := `SELECT
    MIN(check_in) AS first_check_in,
    MAX(check_out) AS last_check_out
FROM attendance
WHERE employee_id = $1
  AND attendance_date = CURRENT_DATE;`

	row := emp_repo.db.QueryRowContext(ctx, query, emp_id)
	var check_data entities.AttendanceDashboard

	err := row.Scan(&check_data.Check_in, &check_data.Check_out)

	if err != nil {
		return entities.AttendanceDashboard{}, err
	}

	return check_data, nil
}

func (emp_repo *PostgresEmployeeRepo) AttendanceIDCheckoutCheck(ctx context.Context, attendance_id *string) (bool, error) {
	query := `SELECT EXISTS (
    SELECT 1
    FROM attendance
    WHERE id = $1
      AND check_out IS NULL
);`
	row := emp_repo.db.QueryRowContext(ctx, query, attendance_id)

	var exists bool

	err := row.Scan(&exists)

	if err != nil {
		log.Println(err)
		return false, err
	}

	return exists, nil
}

func (emp_repo *PostgresEmployeeRepo) PunchInCheck(ctx context.Context, punch_cred entities.PunchCred) (bool, error) {
	query := `SELECT check_in IS NULL AS is_check_in_null from attendance where employee_id=$1 and attendance_date=$2`

	row := emp_repo.db.QueryRowContext(ctx, query, punch_cred.EmpId, punch_cred.Date)

	var data bool
	err := row.Scan(&data)

	if err != nil {
		return false, err
	}

	return data, nil
}

func (emp_repo *PostgresEmployeeRepo) PunchOutCheck(ctx context.Context, punch_cred entities.PunchCred) (bool, error) {
	query := `SELECT check_out IS NULL AS is_check_out_null from attendance where employee_id=$1 and attendance_date=$2`

	row := emp_repo.db.QueryRowContext(ctx, query, punch_cred.EmpId, punch_cred.Date)

	var data bool
	err := row.Scan(&data)

	if err != nil {
		return false, err
	}

	return data, nil
}

func (emp_repo *PostgresEmployeeRepo) AttendanceDisplay(ctx context.Context) ([]entities.AttendanceDisplay, error) {

	// 	query := `SELECT
	//     a.employee_id,
	// 	e.photo,
	// 	dep.name,
	//     e.first_name,
	//     e.middle_name,
	//     e.last_name,
	//     a.attendance_date,

	//     MIN(a.check_in) AS first_check_in,
	//     MAX(a.check_out) AS last_check_out,
	// 	a.latitude,
	// 	a.longitude

	// FROM attendance a
	// JOIN employees e
	//     ON e.id = a.employee_id
	// JOIN departments dep
	//     ON e.department = dep.id

	// GROUP BY
	//     a.employee_id,
	// 	e.photo,
	// 	dep.name,
	//     e.first_name,
	//     e.middle_name,
	//     e.last_name,
	//     a.attendance_date,
	// 	a.latitude,
	// 	a.longitude

	// ORDER BY
	//     a.attendance_date DESC,
	//     a.employee_id;`

	query := `WITH dates AS (
    SELECT generate_series(
        date_trunc('month', CURRENT_DATE),
        date_trunc('month', CURRENT_DATE) + interval '1 month' - interval '1 day',
        interval '1 day'
    )::date AS attendance_date
)

SELECT
    e.id AS employee_id,
    e.photo,
    dep.name AS department,
    e.first_name,
    e.middle_name,
    e.last_name,
    d.attendance_date,

    MIN(a.check_in) AS first_check_in,
    MAX(a.check_out) AS last_check_out,

    (
        SELECT a1.latitude
        FROM attendance a1
        WHERE a1.employee_id = e.id
          AND a1.attendance_date = d.attendance_date
        ORDER BY a1.check_in
        LIMIT 1
    ) AS latitude,

    (
        SELECT a1.longitude
        FROM attendance a1
        WHERE a1.employee_id = e.id
          AND a1.attendance_date = d.attendance_date
        ORDER BY a1.check_in
        LIMIT 1
    ) AS longitude,

    CASE
        WHEN COUNT(a.id) = 0 THEN 'ABSENT'
        ELSE 'PRESENT'
    END AS status

FROM employees e
JOIN departments dep
    ON dep.id = e.department
CROSS JOIN dates d
LEFT JOIN attendance a
    ON a.employee_id = e.id
   AND a.attendance_date = d.attendance_date

GROUP BY
    e.id,
    e.photo,
    dep.name,
    e.first_name,
    e.middle_name,
    e.last_name,
    d.attendance_date

ORDER BY
    d.attendance_date DESC,
    e.id;`

	rows, err := emp_repo.db.QueryContext(ctx, query)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	var attendances []entities.AttendanceDisplay

	for rows.Next() {
		var attendance entities.AttendanceDisplay

		err := rows.Scan(
			&attendance.EmpId,
			&attendance.Photo,
			&attendance.Department,
			&attendance.Fname,
			&attendance.Mname,
			&attendance.Lname,
			&attendance.AttendanceDate,
			&attendance.CheckIn,
			&attendance.Checkout,
			&attendance.Latitude,
			&attendance.Longitude,
			&attendance.Status,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		attendances = append(attendances, attendance)

	}

	return attendances, nil
}

func (emp_repo *PostgresEmployeeRepo) AttendanceLog(ctx context.Context, emp_id string) ([]entities.AttendanceLog, error) {
	// The log is generated from the joining date rather than read from the
	// attendance table, so every day in the employee's tenure is answered and a
	// day with no punch reads as ABSENT instead of silently going missing.
	//
	// joining_date is a varchar, not a date, so it is only cast once it matches
	// the ISO shape the onboarding form writes; anything else falls back to the
	// account's created_at, which keeps a malformed or blank value from
	// failing the whole query.
	query := `SELECT
    d.day::date::text AS attendance_date,
    COALESCE(MIN(a.check_in)::text, '') AS check_in,
    COALESCE(MAX(a.check_out)::text, '') AS check_out,
    CASE WHEN COUNT(a.id) = 0 THEN 'ABSENT' ELSE 'PRESENT' END AS status
FROM employees e
CROSS JOIN generate_series(
    CASE
        WHEN btrim(COALESCE(e.joining_date, '')) ~ '^\d{4}-\d{2}-\d{2}$'
            THEN btrim(e.joining_date)::date
        ELSE COALESCE(e.created_at::date, CURRENT_DATE)
    END,
    CURRENT_DATE,
    interval '1 day'
) AS d(day)
LEFT JOIN attendance a
    ON a.employee_id = e.id
   AND a.attendance_date = d.day::date
WHERE e.id = $1
GROUP BY d.day
ORDER BY d.day DESC`

	rows, err := emp_repo.db.QueryContext(ctx, query, emp_id)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	defer rows.Close()

	// Started as an empty slice so an employee who has not joined yet comes
	// back as [] rather than null, which the client would otherwise have to
	// guard against.
	attendance_logs := []entities.AttendanceLog{}

	for rows.Next() {
		var attendance_log entities.AttendanceLog

		err := rows.Scan(
			&attendance_log.Date,
			&attendance_log.Check_in,
			&attendance_log.Check_out,
			&attendance_log.Status,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		attendance_logs = append(attendance_logs, attendance_log)
	}

	return attendance_logs, nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveTypeCreate(ctx context.Context, leave_type entities.LeaveType) error {
	query := `insert into leave_types (type) values($1)`

	_, err := emp_repo.db.ExecContext(ctx, query, leave_type.Type)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveTypesRead(ctx context.Context) ([]entities.LeaveType, error) {
	query := `select id,type from leave_types`

	rows, err := emp_repo.db.QueryContext(ctx, query)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	var leave_types []entities.LeaveType

	for rows.Next() {
		var leave_type entities.LeaveType

		err := rows.Scan(
			&leave_type.Id,
			&leave_type.Type,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		leave_types = append(leave_types, leave_type)
	}

	return leave_types, nil
}
func (emp_repo *PostgresEmployeeRepo) LeaveTypesUpdate(ctx context.Context, leave_type entities.LeaveType) error {
	query := `Update leave_types set type=$1 where id=$2`

	_, err := emp_repo.db.ExecContext(ctx, query, leave_type.Type, leave_type.Id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveTypeRead(ctx context.Context, leaveType_id string) (entities.LeaveType, error) {
	query := `select id,type from leave_types where id=$1`

	row := emp_repo.db.QueryRowContext(ctx, query, leaveType_id)

	var leave_type entities.LeaveType

	err := row.Scan(&leave_type.Id, &leave_type.Type)

	if err != nil {
		log.Println(err)
		return entities.LeaveType{}, err
	}

	return leave_type, nil
}
func (emp_repo *PostgresEmployeeRepo) LeaveTypeDelete(ctx context.Context, leaveType_id string) error {
	query := `delete from leave_types where id=$1`

	_, err := emp_repo.db.ExecContext(ctx, query, leaveType_id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveRequest(ctx context.Context, leaveRequest entities.LeaveRequest) (string, error) {
	// The id is left to the column default and handed back by RETURNING, so the
	// row and the id the client is told about can never disagree.
	query := `insert into leaves(employee_id,leave_type_id,from_date,to_date,is_half_day,status,reason)
	values($1,$2,$3,$4,$5,$6,$7)
	returning id
	`

	var id string

	err := emp_repo.db.QueryRowContext(ctx, query, leaveRequest.Emp_id,
		leaveRequest.LeaveType_id,
		leaveRequest.FromDate,
		leaveRequest.ToDate,
		leaveRequest.IsHalf_day,
		leaveRequest.Status,
		leaveRequest.Reason,
	).Scan(&id)

	if err != nil {
		return "", err
	}

	return id, nil
}

func (emp_repo *PostgresEmployeeRepo) HasOverlappingLeave(ctx context.Context, emp_id string, from_date string, to_date string) (bool, error) {
	// Two date ranges overlap when each starts before the other ends. Only
	// PENDING and APPROVED leave counts: a rejected request should not stop the
	// employee from applying for the same days again.
	query := `select exists(
		select 1 from leaves
		where employee_id=$1
		  and status in ('PENDING','APPROVED')
		  and from_date <= $3::date
		  and to_date >= $2::date
	)`

	var overlap bool

	err := emp_repo.db.QueryRowContext(ctx, query, emp_id, from_date, to_date).Scan(&overlap)

	if err != nil {
		return false, err
	}

	return overlap, nil
}

func (emp_repo *PostgresEmployeeRepo) MyLeaves(ctx context.Context, emp_id string) ([]entities.MyLeave, error) {
	// Everything is cast to text so the client gets "2026-09-07" and
	// "2026-09-07 14:32:00" rather than a JSON object per nullable column.
	// COALESCE turns a NULL reason into "", which is what stops a NULL from
	// breaking the scan.
	query := `select
    l.id::text,
    lt.type,
    l.from_date::text,
    l.to_date::text,
    l.is_half_day,
    case when l.is_half_day then 0.5 else (l.to_date - l.from_date + 1) end as days,
    l.status,
    coalesce(l.reason, ''),
    coalesce(l.rejection_reason, ''),
    coalesce(trim(approver.first_name || ' ' || approver.last_name),
             trim(rejecter.first_name || ' ' || rejecter.last_name), '') as decided_by,
    coalesce(l.approved_at::text, l.rejected_at::text, '') as decided_at,
    l.created_at::text
from leaves l
join leave_types lt on l.leave_type_id = lt.id
left join employees approver on l.approved_by = approver.id
left join employees rejecter on l.rejected_by = rejecter.id
where l.employee_id = $1
order by l.from_date desc, l.created_at desc;`

	rows, err := emp_repo.db.QueryContext(ctx, query, emp_id)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	// Started as an empty slice so an employee who has never applied comes back
	// as [] rather than null, which is what the table's empty state expects.
	leaves := []entities.MyLeave{}

	for rows.Next() {
		var leave entities.MyLeave

		var isHalfDay sql.NullBool

		err := rows.Scan(
			&leave.Id,
			&leave.LeaveType,
			&leave.FromDate,
			&leave.ToDate,
			&isHalfDay,
			&leave.Days,
			&leave.Status,
			&leave.Reason,
			&leave.RejectionReason,
			&leave.DecidedBy,
			&leave.DecidedAt,
			&leave.CreatedAt,
		)

		if err != nil {
			return nil, err
		}

		leave.IsHalfDay = isHalfDay.Valid && isHalfDay.Bool

		leaves = append(leaves, leave)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return leaves, nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveApprove(ctx context.Context, leave_approve entities.ApprovedBy) (bool, error) {
	// The status is written literally rather than taken from the request, so a
	// caller cannot post {"status":"REJECTED"} to this endpoint and skip the
	// rejection reason. Guarding on the current status makes a second decision a
	// no-op instead of overwriting the first one.
	query := `update leaves
	set approved_by=$1,
	    status='APPROVED',
	    approved_at=current_timestamp,
	    updated_at=current_timestamp,
	    rejected_by=null,
	    rejected_at=null,
	    rejection_reason=null
	where id=$2 and status='PENDING'`

	result, err := emp_repo.db.ExecContext(ctx, query,
		leave_approve.EmpdId,
		leave_approve.Id)

	if err != nil {
		log.Println(err)
		return false, err
	}

	affected, err := result.RowsAffected()

	if err != nil {
		return false, err
	}

	return affected > 0, nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveReject(ctx context.Context, leave_reject entities.RejectedBy) (bool, error) {
	query := `update leaves
	set rejected_by=$1,
	    status='REJECTED',
	    rejection_reason=$2,
	    rejected_at=current_timestamp,
	    updated_at=current_timestamp
	where id=$3 and status='PENDING'`

	result, err := emp_repo.db.ExecContext(ctx, query,
		leave_reject.EmpdId,
		leave_reject.Reason,
		leave_reject.Id)

	if err != nil {
		log.Println(err)
		return false, err
	}

	affected, err := result.RowsAffected()

	if err != nil {
		return false, err
	}

	return affected > 0, nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveStatsCardData(ctx context.Context) (entities.LeaveStatsData, error) {
	query := `SELECT
    COUNT(*) FILTER (
        WHERE status = 'APPROVED'
        AND DATE_TRUNC('month', approved_at) = DATE_TRUNC('month', CURRENT_DATE)
    ) AS approved_month,

    COUNT(*) FILTER (
        WHERE status = 'REJECTED'
        AND DATE_TRUNC('month', updated_at) = DATE_TRUNC('month', CURRENT_DATE)
    ) AS rejected_month,

    COUNT(*) FILTER (
        WHERE status = 'APPROVED'
        AND CURRENT_DATE BETWEEN from_date AND to_date
    ) AS leaves_today
FROM leaves;`

	rows := emp_repo.db.QueryRowContext(ctx, query)

	var leaveStatsdata entities.LeaveStatsData

	err := rows.Scan(
		&leaveStatsdata.ApprovedOnThisMonth,
		&leaveStatsdata.RejectedOnThisMonth,
		&leaveStatsdata.LeavesToday,
	)

	if err != nil {
		return entities.LeaveStatsData{}, err
	}

	return leaveStatsdata, nil

}

func (emp_repo *PostgresEmployeeRepo) PendingLeave(ctx context.Context, emp_id string) ([]entities.PendingLeave, error) {
	query := `SELECT
    lt.type AS leave_type,
    l.from_date,
    l.to_date,
    l.status
FROM leaves l
JOIN leave_types lt
    ON l.leave_type_id = lt.id
WHERE l.employee_id = $1
  AND l.status = 'PENDING'
ORDER BY l.from_date ASC;`

	rows, err := emp_repo.db.QueryContext(ctx, query, emp_id)

	if err != nil {
		return nil, err
	}

	var pending_leaves []entities.PendingLeave

	for rows.Next() {
		var leave entities.PendingLeave

		err := rows.Scan(&leave.LeaveType, &leave.FromDate, &leave.ToDate, &leave.Status)

		if err != nil {
			return nil, err
		}

		pending_leaves = append(pending_leaves, leave)
	}

	return pending_leaves, nil
}

func (emp_repo *PostgresEmployeeRepo) LeaveDisplay(ctx context.Context) ([]entities.LeaveDisplay, error) {
	// employee_id was missing entirely, which is why the HR page's search box
	// filtered on `leave.emp_id` and never matched anything. Every nullable
	// column is coalesced so the row scan cannot fail on a NULL reason and the
	// JSON carries text rather than sql.NullString objects. The result was also
	// unordered, so the table could reshuffle between renders.
	query := `select l.id,
	l.employee_id,
	e.first_name,
	e.photo,
	e.middle_name,
	e.last_name,
	dept.name,
	lt.type,
	l.from_date,
	l.to_date,
	l.is_half_day,
	l.status,
	coalesce(l.reason, ''),
	coalesce(l.rejection_reason, ''),
	coalesce(approver.first_name, ''),
	coalesce(approver.last_name, ''),
	coalesce(rejecter.first_name, ''),
	coalesce(rejecter.last_name, '')
	from leaves l join employees e  on l.employee_id=e.id join leave_types lt on l.leave_type_id=lt.id
	 left join employees approver on l.approved_by=approver.id
	 left join employees rejecter on l.rejected_by=rejecter.id
	 left join departments dept on e.department=dept.id
	 order by l.from_date desc, l.created_at desc`

	var leaves []entities.LeaveDisplay

	rows, err := emp_repo.db.QueryContext(ctx, query)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	for rows.Next() {
		var leave entities.LeaveDisplay

		err := rows.Scan(
			&leave.Id,
			&leave.EmployeeId,
			&leave.F_name,
			&leave.Photo,
			&leave.M_name,
			&leave.L_name,
			&leave.Department,
			&leave.Leave_type,
			&leave.FromDate,
			&leave.ToDate,
			&leave.IsHalfDay,
			&leave.Status,
			&leave.Reason,
			&leave.RejectReason,
			&leave.ApprovedFirstName,
			&leave.ApprovedLastName,
			&leave.RejectedFirstName,
			&leave.RejectedLastName,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		leaves = append(leaves, leave)
	}

	if err := rows.Err(); err != nil {
		log.Println(err)
		return nil, err
	}

	return leaves, nil
}

func (emp_repo *PostgresEmployeeRepo) PassVerify(ctx context.Context, empReq entities.PasswordConfirm) (string, error) {
	query := `select password from employees where id=$1`

	var password string

	row := emp_repo.db.QueryRowContext(ctx, query, empReq.Id)

	err := row.Scan(&password)

	if err != nil {
		log.Println(err)
		return "", err
	}

	return password, nil

}

func (emp_repo *PostgresEmployeeRepo) ChangePass(ctx context.Context, empReq entities.PasswordConfirm) error {
	query := `update employees set password=$1 where id=$2`

	_, err := emp_repo.db.ExecContext(ctx, query, empReq.Password, empReq.Id)

	if err != nil {
		return err
	}

	return nil
}

func (emp_repo *PostgresEmployeeRepo) FetchEmp(ctx context.Context) ([]entities.FetchEmployees, error) {
	query := `select id, CONCAT_WS(' ', first_name, middle_name, last_name) AS full_name from employees`

	rows, err := emp_repo.db.QueryContext(ctx, query)

	if err != nil {
		return nil, err
	}

	var employees []entities.FetchEmployees

	for rows.Next() {
		var employee entities.FetchEmployees

		err := rows.Scan(
			&employee.Id,
			&employee.Name,
		)

		if err != nil {
			return nil, err
		}

		employees = append(employees, employee)
	}

	return employees, nil
}
