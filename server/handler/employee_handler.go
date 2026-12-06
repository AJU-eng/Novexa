package handler

import (
	"encoding/json"
	"fmt"
	"log"
	"myapp/entities"
	middlewares "myapp/middleware"
	"myapp/services"
	"myapp/utils"
	"net/http"
	"time"
)

type EmployeeHandler struct {
	services services.EmployeeServices
}

func NewEmployeeHandler(services *services.EmployeeServices) *EmployeeHandler {
	return &EmployeeHandler{
		services: *services,
	}
}

func (e *EmployeeHandler) OnBoardEmployee(w http.ResponseWriter, r *http.Request) {

	err := r.ParseMultipartForm(20 << 20)

	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var req entities.EmployeeRequest

	req.PersonalDetails.F_name = r.FormValue("PersonalDetails.f_name")
	req.PersonalDetails.M_name = r.FormValue("PersonalDetails.m_name")
	req.PersonalDetails.L_name = r.FormValue("PersonalDetails.l_name")
	req.PersonalDetails.Number = r.FormValue("PersonalDetails.number")
	req.PersonalDetails.Email = r.FormValue("PersonalDetails.email")
	req.PersonalDetails.Password = r.FormValue("PersonalDetails.password")
	req.PersonalDetails.DesignationID = r.FormValue("PersonalDetails.desgination_id")
	req.PersonalDetails.DepartmentID = r.FormValue("PersonalDetails.department_id")
	req.PersonalDetails.Salary = r.FormValue("PersonalDetails.salary")
	req.PersonalDetails.Status = r.FormValue("PersonalDetails.status")
	req.PersonalDetails.DateofBirth = r.FormValue("PersonalDetails.date_of_birth")
	req.PersonalDetails.Gender = r.FormValue("PersonalDetails.gender")
	req.PersonalDetails.MartialStatus = r.FormValue("PersonalDetails.marital_status")
	req.PersonalDetails.Joining_date = r.FormValue("PersonalDetails.joining_date")
	req.PersonalDetails.Employment_type = r.FormValue("PersonalDetails.employment_type")

	req.PersonalDetails.Address_Line1 = r.FormValue("PersonalDetails.address_line1")
	req.PersonalDetails.Address_Line2 = r.FormValue("PersonalDetails.address_line2")
	req.PersonalDetails.City = r.FormValue("PersonalDetails.city")
	req.PersonalDetails.State = r.FormValue("PersonalDetails.state")
	req.PersonalDetails.Pin = r.FormValue("PersonalDetails.pin")
	req.PersonalDetails.Country = r.FormValue("PersonalDetails.country")

	req.PersonalDetails.EmgContactDetails.Emg_contact_name =
		r.FormValue("PersonalDetails.emg_contact.contact_name")

	req.PersonalDetails.EmgContactDetails.Emg_contact_number =
		r.FormValue("PersonalDetails.emg_contact.contact_number")

	req.PersonalDetails.EmgContactDetails.Alt_phoneNumber =
		r.FormValue("PersonalDetails.emg_contact.alt_number")

	req.PersonalDetails.EmgContactDetails.BloodGroup =
		r.FormValue("PersonalDetails.emg_contact.blood_group")

	req.PersonalDetails.EmgContactDetails.Nationality =
		r.FormValue("PersonalDetails.emg_contact.nationality")

	photo, header, err := r.FormFile("PersonalDetails.photo")

	if err == nil {
		defer photo.Close()

		path, err := utils.SaveFile(
			photo,
			header,
			"uploads/employees",
		)

		if err != nil {
			http.Error(w, err.Error(), 500)
			return
		}

		req.PersonalDetails.Photo = path
	} else if err != http.ErrMissingFile {

		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	req.BankDetails.Acc_no = r.FormValue("BankDetails.acc_no")
	req.BankDetails.Ifsc_code = r.FormValue("BankDetails.ifsc_code")
	req.BankDetails.Bank_name = r.FormValue("BankDetails.bank_name")
	req.BankDetails.Acc_type = r.FormValue("BankDetails.acc_type")

	req.TaxDetails.Uan_no = r.FormValue("TaxDetails.uan_no")
	req.TaxDetails.Esic_no = r.FormValue("TaxDetails.esic_no")

	for i := 0; ; i++ {
		docType := r.FormValue(fmt.Sprintf("DocumentDetails[%d].doc_type", i))

		if docType == "" {
			break
		}

		docFile, header, err := r.FormFile(fmt.Sprintf("DocumentDetails[%d].file", i))

		if err != nil {
			continue
		}

		defer docFile.Close()

		path, err := utils.SaveFile(
			docFile,
			header,
			"./uploads/documents",
		)

		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		document := entities.EmpDocu{
			DocType: docType,
			FileUrl: path,
		}

		req.DocumentDetails = append(req.DocumentDetails, document)
	}

	if err != nil {
		log.Println(err)
		w.WriteHeader(400)

		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	data, message, err := e.services.OnBoardServices(r.Context(),
		req.PersonalDetails,
		req.BankDetails,
		req.DocumentDetails,
		req.TaxDetails)

	if err != nil {
		w.WriteHeader(504)

		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)

	json.NewEncoder(w).Encode(map[string]interface{}{
		"data": data,
		"msg":  message,
	})
}

func (e *EmployeeHandler) GetAllEmployee(w http.ResponseWriter, r *http.Request) {
	data, err := e.services.GetAllEmployeeServices(r.Context())
	if err != nil {
		log.Println(err)
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) GetEmployee(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"id"`
	}

	var empReq req

	err := json.NewDecoder(r.Body).Decode(&empReq)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	data, err := e.services.GetEmployeeService(r.Context(), empReq.Id)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) UpdateEmployee(w http.ResponseWriter, r *http.Request) {
	var empReq entities.EmployeeRequest

	err := json.NewDecoder(r.Body).Decode(&empReq)

	if err != nil {
		log.Println(err)
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	message, err := e.services.UpdateEmployeeService(r.Context(), empReq)

	if err != nil {
		log.Println(err)
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	w.WriteHeader(200)

	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})
}

func (e *EmployeeHandler) SuspendEmployee(w http.ResponseWriter, r *http.Request) {
	type req struct {
		EmpId string `json:"emp_id"`
	}

	var Req req

	err := json.NewDecoder(r.Body).Decode(&Req)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := e.services.SuspendEmployeeService(r.Context(), Req.EmpId)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})
}

func (e *EmployeeHandler) PendingLeaveHandler(w http.ResponseWriter, r *http.Request) {
	employeeID, ok := r.Context().Value(middlewares.UserIDKey).(string)

	if !ok {
		http.Error(w, "employee ID not found", http.StatusUnauthorized)
		return
	}

	data, err := e.services.PendingLeaveService(r.Context(), employeeID)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) AttendanceTrack(w http.ResponseWriter, r *http.Request) {
	var attendance entities.Attendance

	err := json.NewDecoder(r.Body).Decode(&attendance)

	if err != nil {
		log.Println(err)
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	data, err := e.services.AttendanceTrackService(r.Context(), attendance)
	if err != nil {
		log.Println(err)
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)

}

func (e *EmployeeHandler) AttendanceDisplay(w http.ResponseWriter, r *http.Request) {
	data, err := e.services.AttendanceDisplayService(r.Context())

	if err != nil {
		log.Println(err)
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)

}
func (e *EmployeeHandler) AttendanceDashboard(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"emp_id"`
	}
	var empReq req

	err := json.NewDecoder(r.Body).Decode(&empReq)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	data, err := e.services.AttendanceDashboardService(r.Context(), empReq.Id)

	if err != nil {
		log.Println(err)
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)

}

func (e *EmployeeHandler) AttendanceLog(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"id"`
	}

	var logReq req

	err := json.NewDecoder(r.Body).Decode(&logReq)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	data, err := e.services.AttendanceLogService(r.Context(), logReq.Id)

	if err != nil {
		log.Println(err)
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) LeaveTypeCreate(w http.ResponseWriter, r *http.Request) {
	var leave_type entities.LeaveType

	err := json.NewDecoder(r.Body).Decode(&leave_type)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	messsage, err := e.services.LeaveTypeCreateService(r.Context(), leave_type)

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": messsage,
	})

}

func (e *EmployeeHandler) LeaveTypesRead(w http.ResponseWriter, r *http.Request) {
	data, err := e.services.LeaveTypesReadService(r.Context())

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) LeaveTypeRead(w http.ResponseWriter, r *http.Request) {
	type reqStruct struct {
		Id string `json:"id"`
	}

	var LeaveRequest reqStruct

	err := json.NewDecoder(r.Body).Decode(&LeaveRequest)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	data, err := e.services.LeaveTypeReadService(r.Context(), LeaveRequest.Id)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) LeaveTypeUpdate(w http.ResponseWriter, r *http.Request) {
	var leave_type entities.LeaveType

	err := json.NewDecoder(r.Body).Decode(&leave_type)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	messsage, err := e.services.LeaveTypeUpdateService(r.Context(), leave_type)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": messsage,
	})
}

func (e *EmployeeHandler) LeaveTypeDelete(w http.ResponseWriter, r *http.Request) {
	type reqStruct struct {
		Id string `json:"id"`
	}

	var LeaveRequest reqStruct

	err := json.NewDecoder(r.Body).Decode(&LeaveRequest)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	message, err := e.services.LeaveTypeDeleteService(r.Context(), LeaveRequest.Id)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})
}

func (e *EmployeeHandler) LeaveRequest(w http.ResponseWriter, r *http.Request) {
	var leave entities.LeaveRequest

	employeeID, ok := r.Context().Value(middlewares.UserIDKey).(string)

	if !ok {
		http.Error(w, "employee ID not found", http.StatusUnauthorized)
		return
	}

	err := json.NewDecoder(r.Body).Decode(&leave)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	// Set after decoding on purpose. This used to be assigned before the body
	// was read, and because the struct carries a json:"emp_id" tag the body
	// would then overwrite it, so anyone could file leave on somebody else's
	// behalf. The owner and the status are now both decided here.
	leave.Emp_id = employeeID
	leave.Status = "PENDING"

	id, err := e.services.LeaveRequestService(r.Context(), leave)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": "leave requested",
		"id":      id,
	})
}

// MyLeaves answers with the requesting employee's own leave, every status, so
// the employee can see a decision and the reason behind it. The id is taken
// from the token and never from the query string.
func (e *EmployeeHandler) MyLeaves(w http.ResponseWriter, r *http.Request) {
	employeeID, ok := r.Context().Value(middlewares.UserIDKey).(string)

	if !ok {
		http.Error(w, "employee ID not found", http.StatusUnauthorized)
		return
	}

	leaves, err := e.services.MyLeavesService(r.Context(), employeeID)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(leaves)
}

func (e *EmployeeHandler) LeaveApprove(w http.ResponseWriter, r *http.Request) {
	var leave_approve entities.ApprovedBy

	err := json.NewDecoder(r.Body).Decode(&leave_approve)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	user_id, ok := r.Context().Value(middlewares.UserIDKey).(string)

	if !ok {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": "unAuthorized",
		})
		return
	}

	leave_approve.EmpdId = user_id
	messsage, err := e.services.LeaveRequestApproveService(r.Context(), leave_approve)

	if err != nil {
		// 400 rather than 504: every error this service returns is a decision
		// the caller got wrong, such as approving a leave twice.
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": messsage,
	})
}
func (e *EmployeeHandler) LeaveReject(w http.ResponseWriter, r *http.Request) {
	var leave_reject entities.RejectedBy

	err := json.NewDecoder(r.Body).Decode(&leave_reject)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	user_id, ok := r.Context().Value(middlewares.UserIDKey).(string)

	if !ok {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": "unAuthorized",
		})
		return
	}

	leave_reject.EmpdId = user_id
	messsage, err := e.services.LeaveRequestRejectService(r.Context(), leave_reject)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": messsage,
	})
}

func (e *EmployeeHandler) LeaveDisplay(w http.ResponseWriter, r *http.Request) {
	data, err := e.services.LeaveRequetDisplayService(r.Context())

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) LeaveStatsData(w http.ResponseWriter, r *http.Request) {
	data, err := e.services.LeaveStatsDataService(r.Context())

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	w.WriteHeader(200)

	json.NewEncoder(w).Encode(data)
}

func (e *EmployeeHandler) Login(w http.ResponseWriter, r *http.Request) {
	var emp_log entities.EmpLog

	err := json.NewDecoder(r.Body).Decode(&emp_log)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})

		return
	}

	data, message, access_token, refresh_token, err := e.services.LoginServices(r.Context(), emp_log)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})

		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "access_token",
		Value:    access_token,
		HttpOnly: true,
		Secure:   false,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   86400,
		Expires:  time.Now().Add(24 * time.Hour),
	})
	http.SetCookie(w, &http.Cookie{
		Name:     "refresh_token",
		Value:    refresh_token,
		HttpOnly: true,
		Secure:   false,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   7 * 24 * 60 * 60,
		Expires:  time.Now().Add(24 * 7 * time.Hour),
	})

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":    data,
		"message": message,
	})

}

func (e *EmployeeHandler) PasswordVerify(w http.ResponseWriter, r *http.Request) {
	var empReq entities.PasswordConfirm

	err := json.NewDecoder(r.Body).Decode(&empReq)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})

		return
	}

	message, err := e.services.PassVerifyService(r.Context(), empReq)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})

		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})
}

func (e *EmployeeHandler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	var empReq entities.PasswordConfirm

	err := json.NewDecoder(r.Body).Decode(&empReq)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})

		return
	}

	message, err := e.services.ChangePassService(r.Context(), empReq)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})

		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}

func (e *EmployeeHandler) FetchEmployee(w http.ResponseWriter, r *http.Request) {
	data, err := e.services.FetchEmployeeService(r.Context())

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})

		return
	}

	w.WriteHeader(200)

	json.NewEncoder(w).Encode(data)
}
