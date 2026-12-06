package handler

import (
	"encoding/json"
	"log"
	"myapp/entities"
	"myapp/services"
	"net/http"
)

type DesignationHandler struct {
	services services.RoleServices
}

func NewDesignationHandler(services *services.RoleServices) *DesignationHandler {
	return &DesignationHandler{
		services: *services,
	}
}

func (role *DesignationHandler) CreateRole(w http.ResponseWriter, r *http.Request) {
	var roleRequest entities.Designations

	err := json.NewDecoder(r.Body).Decode(&roleRequest)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	message, err := role.services.CreateRoleServices(r.Context(), roleRequest)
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
func (role *DesignationHandler) ReadRoles(w http.ResponseWriter, r *http.Request) {

	data, err := role.services.ReadRoleServices(r.Context())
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

func (role *DesignationHandler) UpdateRole(w http.ResponseWriter, r *http.Request) {
	var roleRequest entities.Designations

	err := json.NewDecoder(r.Body).Decode(&roleRequest)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	message, err := role.services.UpdateRoleServices(r.Context(), roleRequest)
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

func (role *DesignationHandler) DeleteRole(w http.ResponseWriter, r *http.Request) {
	var roleRequest entities.Designations

	err := json.NewDecoder(r.Body).Decode(&roleRequest)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	message, err := role.services.DeleteRoleServices(r.Context(), roleRequest.Id)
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

func (role *DesignationHandler) GetRole(w http.ResponseWriter, r *http.Request) {
	type getRoleRequest struct {
		Id string `json:"id"`
	}

	var getRole getRoleRequest

	err := json.NewDecoder(r.Body).Decode(&getRole)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	data, err := role.services.GetRoleServices(r.Context(), getRole.Id)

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

func (role *DesignationHandler) GetDesByDept(w http.ResponseWriter, r *http.Request) {
	type req struct {
		DeptID string `json:"dept_id"`
	}

	var desReq req

	err := json.NewDecoder(r.Body).Decode(&desReq)

	if err != nil {
		log.Println(err)
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
		return
	}

	data, err := role.services.GetDesByDeptServices(r.Context(), desReq.DeptID)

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
