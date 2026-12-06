package handler

import (
	"encoding/json"
	"myapp/entities"
	"myapp/services"
	"net/http"
)

type DepartmentHandler struct {
	services services.DepartmentServices
}

func NewDepartmentHandler(services *services.DepartmentServices) *DepartmentHandler {
	return &DepartmentHandler{
		services: *services,
	}
}

func (d *DepartmentHandler) CreateDepartment(w http.ResponseWriter, r *http.Request) {
	var department entities.Department

	err := json.NewDecoder(r.Body).Decode(&department)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := d.services.CreateDepartmentService(r.Context(), department)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})
}

func (d *DepartmentHandler) ReadDepartments(w http.ResponseWriter, r *http.Request) {

	data, err := d.services.ReadDepartmentService(r.Context())

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)
}

func (d *DepartmentHandler) UpdateDepartment(w http.ResponseWriter, r *http.Request) {
	var department entities.Department

	err := json.NewDecoder(r.Body).Decode(&department)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := d.services.UpdateDepartmentService(r.Context(), department)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})
}

func (d *DepartmentHandler) DeleteDepartment(w http.ResponseWriter, r *http.Request) {
	var department entities.Department

	err := json.NewDecoder(r.Body).Decode(&department)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := d.services.DeleteDepartmentService(r.Context(), department.Id)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})
}

func (d *DepartmentHandler) GetDepartment(w http.ResponseWriter, r *http.Request) {
	type getDepartmentRequest struct {
		Id string `json:"id"`
	}

	var getDepartment getDepartmentRequest

	err := json.NewDecoder(r.Body).Decode(&getDepartment)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	data, err := d.services.GetDepartmentServices(r.Context(), getDepartment.Id)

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
