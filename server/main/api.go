package main

import (
	"log"
	"myapp/handler"
	middlewares "myapp/middleware"
	"myapp/repository"
	employeeRepo "myapp/repository/Employee"
	departmentRepo "myapp/repository/Infra"
	designationRepo "myapp/repository/Infra"
	"myapp/services"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

type application struct {
	config Config
}

type Config struct {
	addr     string
	dbConfig dbConfig
}

type dbConfig struct {
	addr           string
	maxOpenConnecs int
	maxIdleConnecs int
	maxIdleTime    string
}

func (app *application) Mount() http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.Logger)

	fileServer := http.FileServer(http.Dir("./uploads"))

	r.Handle("/uploads/*", http.StripPrefix("/uploads/", fileServer))

	db, err := repository.New(
		app.config.dbConfig.addr,
		app.config.dbConfig.maxOpenConnecs,
		app.config.dbConfig.maxIdleConnecs, app.config.dbConfig.maxIdleTime)

	if err != nil {
		log.Println(err)
		return nil
	}

	department_repo := departmentRepo.NewDepartmentRepo(db)
	department_services := services.NewDepartmentServices(department_repo)
	department_handler := handler.NewDepartmentHandler(department_services)

	employee_repo := employeeRepo.NewEmployeeRepository(db)
	bank_repo := employeeRepo.NewEmpBankRepository(db)
	doc_repo := employeeRepo.NewEmpDocRepository(db)
	tax_repo := employeeRepo.NewTaxCompRepository(db)
	emg_repo := employeeRepo.NewEmpEmgRepository(db)
	employee_service := services.NewEmployeeServices(employee_repo, bank_repo, doc_repo, db, tax_repo, *emg_repo)
	employee_handler := handler.NewEmployeeHandler(employee_service)

	customer_repo := repository.NewLeadRepository(db)
	customer_service := services.NewLeadServices(customer_repo)
	customer_handler := handler.NewLeadHandler(customer_service)

	designation_repo := designationRepo.NewRoleRepository(db)
	designation_services := services.NewRoleServices(designation_repo)
	designation_handler := handler.NewDesignationHandler(designation_services)

	asset_repo := repository.NewAssetRepository(db)
	asset_service := services.NewAssetServices(asset_repo)
	asset_handler := handler.NewAssetHandler(asset_service)

	project_repo := repository.NewProjectRepository(db)
	project_services := services.NewProjectServices(db, project_repo)
	project_handler := handler.NewProjectHandler(project_services)

	support_repo := repository.NewSupportRepository(db)
	support_services := services.NewSupportServices(db, support_repo)
	support_handler := handler.NewSupportHandler(support_services)

	r.Route("/v1", func(r chi.Router) {

		//MODULE 1
		r.Post("/login", employee_handler.Login)

		r.Group(func(r chi.Router) {

			r.Use(middlewares.AuthMiddleware)

			//MODULE 1
			r.Get("/readDepts", department_handler.ReadDepartments)
			r.Post("/updateDept", department_handler.UpdateDepartment)
			r.Post("/deleteDept", department_handler.DeleteDepartment)
			r.Post("/getDept", department_handler.GetDepartment)
			r.Post("/createDes", designation_handler.CreateRole)
			r.Get("/readDes", designation_handler.ReadRoles)
			r.Post("/updateDes", designation_handler.UpdateRole)
			r.Post("/deleteDes", designation_handler.DeleteRole)
			r.Post("/getDes", designation_handler.GetRole)
			r.Post("/getDesByDept", designation_handler.GetDesByDept)
			r.Post("/onBoard", employee_handler.OnBoardEmployee)
			r.Get("/getEmployees", employee_handler.GetAllEmployee)
			r.Post("/getEmployee", employee_handler.GetEmployee)
			r.Patch("/upateEmployee", employee_handler.UpdateEmployee)
			r.Post("/suspendEmployee", employee_handler.SuspendEmployee)
			r.Post("/attendanceRegister", employee_handler.AttendanceTrack)
			r.Get("/attendanceDisplay", employee_handler.AttendanceDisplay)
			r.Post("/attendanceDash", employee_handler.AttendanceDashboard)
			r.Post("/attendanceLog", employee_handler.AttendanceLog)
			r.Post("/createLeaveType", employee_handler.LeaveTypeCreate)
			r.Get("/readLeaveTypes", employee_handler.LeaveTypesRead)
			r.Post("/readLeaveType", employee_handler.LeaveTypeRead)
			r.Post("/updateLeaveType", employee_handler.LeaveTypeUpdate)
			r.Post("/DeleteLeaveType", employee_handler.LeaveTypeDelete)
			r.Post("/requestLeave", employee_handler.LeaveRequest)
			r.Get("/myLeaves", employee_handler.MyLeaves)
			r.Post("/approveLeave", employee_handler.LeaveApprove)
			r.Post("/rejectLeave", employee_handler.LeaveReject)
			r.Get("/leaveStatsData", employee_handler.LeaveStatsData)
			r.Get("/displayLeave", employee_handler.LeaveDisplay)
			r.Post("/verifyPass", employee_handler.PasswordVerify)
			r.Get("/PendingLeaves", employee_handler.PendingLeaveHandler)
			r.Get("/fetchEmployees", employee_handler.FetchEmployee)

			//MODULE 2
			r.Post("/createLead", customer_handler.CreateLead)
			r.Get("/readLeads", customer_handler.ReadLeads)
			r.Post("/readLead", customer_handler.ReadLead)
			r.Post("/updateLead", customer_handler.UpdateLead)
			r.Post("/deleteLead", customer_handler.DeleteLead)
			r.Post("/createCustomer", customer_handler.CreateCustomer)
			r.Get("/readCustomers", customer_handler.ReadAllClients)
			r.Post("/readCustomer", customer_handler.ReadClientInfo)
			r.Post("/updateCustomer", customer_handler.UpdateService)
			r.Post("/deleteCustomer", customer_handler.DeleteClient)
			r.Post("/createContract", customer_handler.CreateContract)
			r.Post("/updateContract", customer_handler.UpdateContract)
			r.Post("/updateContractStatus", customer_handler.UpdateContractStatus)
			r.Get("/getContracts", customer_handler.ReadAllContract)
			r.Post("/getContractIndividual", customer_handler.ReadIndContract)

			//MODULE 4
			r.Post("/createAssetCat", asset_handler.CreateAssetCategory)
			r.Get("/readAssetCat", asset_handler.ReadAssetCategory)
			r.Post("/updateAssetCat", asset_handler.UpdateAssetCategory)
			r.Post("/deleteAssetCat", asset_handler.DeleteAssetCategory)
			r.Post("/createAsset", asset_handler.CreateAsset)
			r.Get("/readAsset", asset_handler.ReadAssets)
			r.Post("/updateAsset", asset_handler.UpdateAsset)
			r.Post("/deleteAsset", asset_handler.DeleteAsset)
			r.Post("/allocateAsset", asset_handler.AssetAllocate)
			r.Post("/deallocateAsset", asset_handler.AssetDeallocate)

			//MODULE 5

			r.Post("/createProject", project_handler.CreateProject)
			r.Get("/readProject", project_handler.DisplayProjects)
			r.Post("/updateProject", project_handler.UpdateProject)
			r.Post("/deleteProject", project_handler.DeleteProject)

			r.Get("/readProjectMembers/{projectID}", project_handler.GetProjectMembers)
			r.Post("/addProjectMembers", project_handler.AddProjectMembers)
			r.Post("/removeProjectMember", project_handler.RemoveProjectMember)

			r.Post("/createWorkType", project_handler.CreateWorkType)
			r.Get("/readWorkType", project_handler.GetAllWorkTypes)
			r.Get("/readWorkTypeById", project_handler.GetWorkTypeByID)
			r.Post("/updateWorkType", project_handler.UpdateWorkType)
			r.Post("/deleteWorkType", project_handler.DeleteWorkType)
	r.Get("/readWorkTypeUsage", project_handler.GetWorkTypeUsage)

			r.Post("/createBacklog", project_handler.CreateBacklog)
			r.Get("/readBacklog", project_handler.GetAllBacklog)
			r.Get("/readBacklogById", project_handler.GetBacklogByID)
	r.Post("/updateBacklog", project_handler.UpdateBacklog)
	r.Post("/deleteBacklog", project_handler.DeleteBacklog)
	// Moving an item between sprints, or back to the unassigned pool. Separate
	// from updateBacklog so a move cannot change the item's other fields.
	r.Post("/updateBacklogSprint", project_handler.UpdateBacklogAssignment)
	// Moving a task between kanban columns. Separate from updateBacklog so a
	// drag cannot change the item's other fields.
	r.Post("/updateBacklogStatus", project_handler.UpdateBacklogStatus)
	// The same move for a whole selection: the backlog view ticks tasks and
	// assigns them to a sprint in one action.
	r.Post("/updateBacklogSprints", project_handler.MoveBacklogsToSprint)

	// Sprint numbers are assigned by the server, so the create endpoint takes
	// no sprint_number and the read endpoint exists only so the form can show
	// which number the next sprint of a project will get.
	r.Post("/createSprint", project_handler.CreateSprint)
	r.Get("/readSprint", project_handler.GetAllSprints)
	// One employee's sprints: the ones they are on the team of, plus the ones
	// belonging to a project they are on the team of. The task board is opened by
	// an engineer, who only needs their own work, so the team filter happens here
	// rather than by reading every sprint and narrowing on the client.
	r.Get("/readSprintsForEmployee/{employeeID}", project_handler.GetSprintsForEmployee)
	r.Get("/readSprintById/{sprintID}", project_handler.GetSprintByID)
	r.Get("/readNextSprintNumber/{projectID}", project_handler.GetNextSprintNumber)
	// A new sprint claims the project's unassigned backlog, so the form needs to
	// know how much of it is waiting before anything is saved.
	r.Get("/readUnclaimedBacklog/{projectID}", project_handler.GetUnclaimedBacklog)
	// What a sprint is made of. A sprint holds items of every work type, so the
	// detail view reads the mix rather than the sprint's focus label.
	r.Get("/readSprintWorkTypes/{sprintID}", project_handler.GetSprintWorkTypes)
	// Who is working on a sprint. A sprint's team is a subset of its project's
	// team, which the service enforces.
	r.Get("/readSprintMembers/{sprintID}", project_handler.GetSprintMembers)
	r.Post("/addSprintMembers", project_handler.AddSprintMembers)
	r.Post("/removeSprintMember", project_handler.RemoveSprintMember)
	r.Post("/updateSprint", project_handler.UpdateSprint)
	r.Post("/deleteSprint", project_handler.DeleteSprint)

	//MODULE 7: SUPPORT
	// The support section reads the whole queue in one request, because the
	// chat tab shows every thread it lists and splitting the threads into their
	// own calls would mean a round trip per conversation.
	r.Get("/readSupportChat", support_handler.Chat)
	// One request per reporting period, so changing the dropdown does not
	// trigger a request per card on the screen.
	r.Get("/readSlaMonitoring", support_handler.SLA)
	r.Post("/createSupportTicket", support_handler.CreateTicket)
	r.Post("/sendSupportMessage", support_handler.SendMessage)
	r.Post("/updateSupportTicketStatus", support_handler.SetTicketStatus)
	r.Post("/claimSupportTicket", support_handler.ClaimTicket)
	r.Post("/markSupportThreadRead", support_handler.MarkRead)

		})

		r.Post("/createDept", department_handler.CreateDepartment)
		r.Post("/clientLogin", customer_handler.ClientLogin)
	})

	return r
}

func (app *application) enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Credentials", "true")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func (app *application) Run(mux http.Handler) error {
	server := http.Server{
		Addr:           app.config.addr,
		Handler:        app.enableCORS(mux),
		ReadTimeout:    time.Second * 10,
		WriteTimeout:   time.Second * 10,
		MaxHeaderBytes: 10,
	}

	return server.ListenAndServe()
}
