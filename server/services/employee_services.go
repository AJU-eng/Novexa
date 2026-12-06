package services

import (
	"context"
	"crypto/rand"
	"database/sql"
	"errors"
	"log"
	"math/big"
	"myapp/entities"
	repository "myapp/repository/Employee"
	"strings"
	"time"

	"myapp/utils"

	"golang.org/x/crypto/bcrypt"
)

type EmployeeServices struct {
	db           *sql.DB
	Emp_repo     repository.EmployeeRepository
	EmpBank_repo repository.EmpBankRepistory
	EmpDoc_repo  repository.EmpDocRepository
	TaxComp_repo repository.TaxCompRepository
	Emg_repo     repository.PostgresEmpEmgRepo
}

func NewEmployeeServices(Emp_repo repository.EmployeeRepository,
	EmpBank_repo repository.EmpBankRepistory,
	EmpDoc_repo repository.EmpDocRepository,
	db *sql.DB,
	TaxComp_repo repository.TaxCompRepository,
	Emg_repo repository.PostgresEmpEmgRepo) *EmployeeServices {
	return &EmployeeServices{
		db:           db,
		Emp_repo:     Emp_repo,
		EmpBank_repo: EmpBank_repo,
		EmpDoc_repo:  EmpDoc_repo,
		TaxComp_repo: TaxComp_repo,
		Emg_repo:     Emg_repo,
	}
}

func GeneratePassword(length int) (string, error) {
	const letters = "abcdefghijklmnopqrstuvwxyz"

	password := make([]byte, length)

	for i := range password {
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(letters))))
		if err != nil {
			return "", err
		}
		password[i] = letters[n.Int64()]
	}

	return string(password), nil
}

func (employee_services *EmployeeServices) OnBoardServices(ctx context.Context,
	emp entities.Employee,
	empBank entities.EmpBank,
	EmpDoc []entities.EmpDocu,
	taxComp entities.TaxComp) (entities.CreateRes, string, error) {

	tx, err := employee_services.db.BeginTx(ctx, nil)

	if err != nil {
		log.Println(err)
		return entities.CreateRes{}, "", err
	}

	defer tx.Rollback()

	empRepo := repository.NewEmployeeRepository(tx)
	bankRepo := repository.NewEmpBankRepository(tx)
	docRepo := repository.NewEmpDocRepository(tx)
	taxRepo := repository.NewTaxCompRepository(tx)
	emgRepo := repository.NewEmpEmgRepository(tx)

	password, err := GeneratePassword(5)

	if err != nil {
		log.Println(err)
		return entities.CreateRes{}, "", err
	}

	hasedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)

	if err != nil {
		log.Println(err)
		return entities.CreateRes{}, "", err
	}

	emp.Password = string(hasedPassword)

	emp_data, err := empRepo.Create(ctx, emp)

	if err != nil {
		log.Println("error here 1")
		return entities.CreateRes{}, "", err
	}

	empBank.Emp_id = emp_data.Id

	taxComp.EmpId = emp_data.Id

	var emg_repo entities.EmgContact

	emg_repo = emp.EmgContactDetails
	emg_repo.EmpId = emp_data.Id

	err = emgRepo.Create(ctx, emg_repo)

	if err != nil {
		return entities.CreateRes{}, "", err
	}

	for i := 0; i < len(EmpDoc); i++ {
		EmpDoc[i].EmpId = emp_data.Id
	}

	err = bankRepo.Create(ctx, empBank)

	if err != nil {
		log.Println("error here 2")
		return entities.CreateRes{}, "", err
	}

	for j := 0; j < len(EmpDoc); j++ {

		err = docRepo.Create(ctx, EmpDoc[j])
		if err != nil {
			return entities.CreateRes{}, "", err
		}
	}

	err = taxRepo.Create(ctx, taxComp)

	if err != nil {
		log.Println("error here 3")
		return entities.CreateRes{}, "", err
	}

	if err := tx.Commit(); err != nil {
		return entities.CreateRes{}, "", err
	}

	body, err := utils.ParseWelcomeTemplate(utils.WelcomeEmailData{
		CompanyName:       "Novexa IT Solutions",
		EmployeeName:      emp.F_name,
		OfficialEmail:     emp.Email,
		TemporaryPassword: password,
	})

	if err != nil {
		return entities.CreateRes{}, "", err
	}

	err = utils.SendEmail(
		emp.Email,
		"Welcome to Novexa IT Solutions",
		body,
	)
	if err != nil {
		return entities.CreateRes{}, "", err
	}

	log.Println(password)

	log.Printf("email send successfully %v ", emp.Email)

	return emp_data, "employee onboarded successfully", nil
}

func (employee_service *EmployeeServices) LoginServices(ctx context.Context, emp_log entities.EmpLog) (entities.EmpSuccessLogin, string, string, string, error) {
	emp, err := employee_service.Emp_repo.Login(ctx, emp_log)

	if err != nil {
		return entities.EmpSuccessLogin{}, "", "", "", err
	}

	err = bcrypt.CompareHashAndPassword([]byte(emp.Password), []byte(emp_log.Password))

	if err != nil {
		log.Println(err)
		return entities.EmpSuccessLogin{}, "", "", "", errors.New("invalid password")
	}

	access_token, refresh_token, err := utils.GenerateTokens(emp.Id, emp.Role)

	return emp, "user logined", access_token, refresh_token, nil

}

func (employee_service *EmployeeServices) GetAllEmployeeServices(ctx context.Context) ([]entities.GetEmployees, error) {
	return employee_service.Emp_repo.ReadAll(ctx)
}

func (employee_service *EmployeeServices) GetEmployeeService(ctx context.Context, emp_id string) (entities.EmployeeRequest, error) {
	var employeeData entities.EmployeeRequest

	empData, err := employee_service.Emp_repo.Read(ctx, emp_id)

	if err != nil {
		return entities.EmployeeRequest{}, err
	}

	empBankData, err := employee_service.EmpBank_repo.Read(ctx, emp_id)

	if err != nil {
		return entities.EmployeeRequest{}, err
	}

	empDocData, err := employee_service.EmpDoc_repo.Read(ctx, emp_id)

	if err != nil {
		return entities.EmployeeRequest{}, err
	}

	empTaxData, err := employee_service.TaxComp_repo.Read(ctx, emp_id)

	if err != nil {
		return entities.EmployeeRequest{}, err
	}

	empEmgData, err := employee_service.Emg_repo.Get(ctx, emp_id)

	if err != nil {
		return entities.EmployeeRequest{}, err
	}

	employeeData.PersonalDetails = empData
	employeeData.BankDetails = empBankData
	employeeData.PersonalDetails.EmgContactDetails = empEmgData
	employeeData.DocumentDetails = empDocData
	employeeData.TaxDetails = empTaxData

	return employeeData, nil

}

func (employee_service *EmployeeServices) UpdateEmployeeService(ctx context.Context, emp entities.EmployeeRequest) (string, error) {

	emp.BankDetails.Emp_id = emp.PersonalDetails.Id
	emp.TaxDetails.EmpId = emp.PersonalDetails.Id

	log.Println(emp.BankDetails.Bank_name)
	log.Println(emp.PersonalDetails.L_name)
	err := employee_service.Emp_repo.Update(ctx, emp.PersonalDetails)
	if err != nil {
		log.Println("update 1")
		return "", err
	}

	err = employee_service.EmpBank_repo.Update(ctx, emp.BankDetails)
	if err != nil {
		log.Println("update 2")
		return "", err
	}

	for i := 0; i < len(emp.DocumentDetails); i++ {
		emp.DocumentDetails[i].EmpId = emp.PersonalDetails.Id
		err := employee_service.EmpDoc_repo.Update(ctx, emp.DocumentDetails[i])
		if err != nil {
			log.Println("update 3")
			log.Println(err)
			return "", err
		}
	}

	err = employee_service.TaxComp_repo.Update(ctx, emp.TaxDetails)

	if err != nil {
		log.Println("update 4")
		return "", err
	}

	return "employee updated", nil

}

func (employee_service *EmployeeServices) SuspendEmployeeService(ctx context.Context, emp_id string) (string, error) {
	err := employee_service.Emp_repo.SuspendEmployee(ctx, emp_id)

	if err != nil {
		return "", err
	}

	return "employee suspended", nil
}

func (employee_service *EmployeeServices) AttendanceDashboardService(ctx context.Context, emp_id string) (entities.AttendanceDashboard, error) {
	return employee_service.Emp_repo.AttendanceDashboard(ctx, emp_id)
}

func (employee_service *EmployeeServices) PendingLeaveService(ctx context.Context, emp_id string) ([]entities.PendingLeave, error) {
	data, err := employee_service.Emp_repo.PendingLeave(ctx, emp_id)

	if err != nil {
		return nil, err
	}

	return data, nil
}

func (employee_service *EmployeeServices) AttendanceTrackService(ctx context.Context, attendance entities.Attendance) (entities.AttendanceRegisterResponse, error) {

	var responseData entities.AttendanceRegisterResponse
	var err error

	// No attendance ID → Punch In → Create
	if attendance.Id == "" {

		responseData, err = employee_service.Emp_repo.AttendanceCreate(
			ctx,
			attendance,
		)

		if err != nil {
			return entities.AttendanceRegisterResponse{}, err
		}

	} else {

		// Attendance ID exists → Punch Out → Update
		responseData, err = employee_service.Emp_repo.AttendanceUpdate(
			ctx,
			attendance,
		)

		if err != nil {
			return entities.AttendanceRegisterResponse{}, err
		}
	}

	return responseData, nil

}

func (employee_service *EmployeeServices) AttendanceDisplayService(ctx context.Context) ([]entities.AttendanceDisplay, error) {
	return employee_service.Emp_repo.AttendanceDisplay(ctx)
}

func (employee_service *EmployeeServices) AttendanceLogService(ctx context.Context, emp_id string) ([]entities.AttendanceLog, error) {
	return employee_service.Emp_repo.AttendanceLog(ctx, emp_id)
}

func (employee_service *EmployeeServices) LeaveTypeCreateService(ctx context.Context, leave_type entities.LeaveType) (string, error) {
	err := employee_service.Emp_repo.LeaveTypeCreate(ctx, leave_type)

	if err != nil {
		return "", err
	}

	return "leave_type created", nil
}

func (employee_service *EmployeeServices) LeaveTypesReadService(ctx context.Context) ([]entities.LeaveType, error) {
	return employee_service.Emp_repo.LeaveTypesRead(ctx)
}

func (employee_service *EmployeeServices) LeaveTypeUpdateService(ctx context.Context, leave_type entities.LeaveType) (string, error) {
	err := employee_service.Emp_repo.LeaveTypesUpdate(ctx, leave_type)

	if err != nil {
		return "", err
	}

	return "leave type udpated", nil
}

func (employee_service *EmployeeServices) LeaveTypeReadService(ctx context.Context, leaveType_id string) (entities.LeaveType, error) {
	return employee_service.Emp_repo.LeaveTypeRead(ctx, leaveType_id)
}

func (employee_service *EmployeeServices) LeaveTypeDeleteService(ctx context.Context, leaveType_id string) (string, error) {
	err := employee_service.Emp_repo.LeaveTypeDelete(ctx, leaveType_id)

	if err != nil {
		return "", err
	}

	return "leave type deleted", err
}

// LeaveRequestService files a leave request for the employee named on the
// request. The status is forced to PENDING here rather than trusted from the
// body, and the dates and the reason are checked before anything reaches the
// database, so a bad request comes back as a sentence the employee can read
// instead of a constraint violation. It answers with the id the database
// generated, not a greeting.
func (employee_service *EmployeeServices) LeaveRequestService(ctx context.Context, leave entities.LeaveRequest) (string, error) {
	leave.LeaveType_id = strings.TrimSpace(leave.LeaveType_id)
	leave.FromDate = strings.TrimSpace(leave.FromDate)
	leave.ToDate = strings.TrimSpace(leave.ToDate)
	leave.Reason = strings.TrimSpace(leave.Reason)

	if leave.LeaveType_id == "" {
		return "", errors.New("choose a leave type")
	}

	from, err := parseLeaveDate(leave.FromDate)

	if err != nil {
		return "", errors.New("from date is not a valid date")
	}

	to, err := parseLeaveDate(leave.ToDate)

	if err != nil {
		return "", errors.New("to date is not a valid date")
	}

	if to.Before(from) {
		return "", errors.New("the last day cannot be before the first day")
	}

	// Leave cannot be booked for a day that has already gone. The database runs
	// on GMT, so "today" is taken from the same clock that stores the punches,
	// rather than from whatever zone the server happens to be configured with.
	today := time.Now().UTC().Truncate(24 * time.Hour)

	if from.Before(today) {
		return "", errors.New("leave cannot start on a past date")
	}

	if leave.Reason == "" {
		return "", errors.New("give a reason for the leave")
	}

	overlap, err := employee_service.Emp_repo.HasOverlappingLeave(ctx, leave.Emp_id, leave.FromDate, leave.ToDate)

	if err != nil {
		return "", err
	}

	if overlap {
		return "", errors.New("you already have leave pending or approved for those dates")
	}

	// Set after the checks, so nothing from the request body can pre-fill it.
	leave.Status = "PENDING"

	id, err := employee_service.Emp_repo.LeaveRequest(ctx, leave)

	if err != nil {
		return "", err
	}

	return id, nil
}

func parseLeaveDate(value string) (time.Time, error) {
	return time.Parse("2006-01-02", value)
}

func (employee_service *EmployeeServices) LeaveRequestApproveService(ctx context.Context, leaveApprove entities.ApprovedBy) (string, error) {
	updated, err := employee_service.Emp_repo.LeaveApprove(ctx, leaveApprove)

	if err != nil {
		return "", err
	}

	if !updated {
		return "", errors.New("this leave has already been decided")
	}

	return "leave approved", nil
}

func (employee_service *EmployeeServices) LeaveRequestRejectService(ctx context.Context, leaveReject entities.RejectedBy) (string, error) {
	// The reason is the point of the rejection, so a blank one is refused here
	// rather than stored empty and shown to the employee as nothing at all.
	leaveReject.Reason = strings.TrimSpace(leaveReject.Reason)

	if leaveReject.Reason == "" {
		return "", errors.New("give a reason for rejecting this leave")
	}

	updated, err := employee_service.Emp_repo.LeaveReject(ctx, leaveReject)

	if err != nil {
		return "", err
	}

	if !updated {
		return "", errors.New("this leave has already been decided")
	}

	return "leave rejected", nil
}

func (employee_service *EmployeeServices) MyLeavesService(ctx context.Context, emp_id string) ([]entities.MyLeave, error) {
	return employee_service.Emp_repo.MyLeaves(ctx, emp_id)
}

func (employee_service *EmployeeServices) LeaveStatsDataService(ctx context.Context) (entities.LeaveStatsData, error) {
	return employee_service.Emp_repo.LeaveStatsCardData(ctx)
}

func (employee_service *EmployeeServices) LeaveRequetDisplayService(ctx context.Context) ([]entities.LeaveDisplay, error) {
	return employee_service.Emp_repo.LeaveDisplay(ctx)
}

func (employee_service *EmployeeServices) PassVerifyService(ctx context.Context, empReq entities.PasswordConfirm) (string, error) {
	pass, err := employee_service.Emp_repo.PassVerify(ctx, empReq)

	if err != nil {
		return "", err
	}

	err = bcrypt.CompareHashAndPassword([]byte(pass), []byte(empReq.Password))

	if err != nil {
		return "", err
	}

	return "password verified", nil
}

func (employee_service *EmployeeServices) ChangePassService(ctx context.Context, empReq entities.PasswordConfirm) (string, error) {
	err := employee_service.Emp_repo.ChangePass(ctx, empReq)

	if err != nil {
		return "", err
	}

	return "password changed", nil
}

func (employee_service *EmployeeServices) FetchEmployeeService(ctx context.Context) ([]entities.FetchEmployees, error) {
	data, err := employee_service.Emp_repo.FetchEmp(ctx)

	if err != nil {
		return nil, err
	}

	return data, nil
}
