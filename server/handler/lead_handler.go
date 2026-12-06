package handler

import (
	"encoding/json"
	"log"
	"myapp/entities"
	"myapp/services"
	"net/http"
	"time"
)

type LeadHandler struct {
	services services.LeadServices
}

func NewLeadHandler(services *services.LeadServices) *LeadHandler {
	return &LeadHandler{
		services: *services,
	}
}

func (c *LeadHandler) CreateCustomer(w http.ResponseWriter, r *http.Request) {
	var client entities.Client

	err := json.NewDecoder(r.Body).Decode(&client)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := c.services.LeadConversionService(r.Context(), client)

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

func (c *LeadHandler) ReadAllClients(w http.ResponseWriter, r *http.Request) {

	data, err := c.services.ReadAllService(r.Context())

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

func (c *LeadHandler) ReadClientInfo(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"id"`
	}

	var clientReq req

	err := json.NewDecoder(r.Body).Decode(&clientReq)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	data, err := c.services.ReadService(r.Context(), clientReq.Id)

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

func (c *LeadHandler) ClientLogin(w http.ResponseWriter, r *http.Request) {
	var login_cred entities.LoginClient

	err := json.NewDecoder(r.Body).Decode(&login_cred)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	log.Println(login_cred)

	access_token, refresh_token, message, err := c.services.LoginService(r.Context(), login_cred)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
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
	json.NewEncoder(w).Encode(map[string]any{
		"message": message,
		"data": map[string]any{
			"Id":   login_cred.ClientID,
			"Role": "Client",
		},
	})
}

func (c *LeadHandler) UpdateService(w http.ResponseWriter, r *http.Request) {
	var client entities.Client

	err := json.NewDecoder(r.Body).Decode(&client)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := c.services.UpdateService(r.Context(), client)

	if err != nil {
		w.WriteHeader(504)
		log.Println(err)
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

func (c *LeadHandler) DeleteClient(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"id"`
	}

	var clientReq req

	err := json.NewDecoder(r.Body).Decode(&clientReq)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := c.services.DeleteService(r.Context(), clientReq.Id)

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

func (c *LeadHandler) CreateContract(w http.ResponseWriter, r *http.Request) {
	var contract entities.Contract

	err := json.NewDecoder(r.Body).Decode(&contract)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	messsage, err := c.services.CreateContractService(r.Context(), contract)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": messsage,
	})
}

func (c *LeadHandler) UpdateContractStatus(w http.ResponseWriter, r *http.Request) {
	var UpdateCntrtStatus entities.ApproveContract

	err := json.NewDecoder(r.Body).Decode(&UpdateCntrtStatus)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := c.services.UpdateContractStatusService(r.Context(), UpdateCntrtStatus)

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

func (c *LeadHandler) UpdateContract(w http.ResponseWriter, r *http.Request) {
	var updateCntrct entities.UpdateContract

	err := json.NewDecoder(r.Body).Decode(&updateCntrct)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}

	message, err := c.services.UpdateContractService(r.Context(), updateCntrct)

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

func (c *LeadHandler) ReadAllContract(w http.ResponseWriter, r *http.Request) {
	data, err := c.services.ReadContractAllService(r.Context())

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

func (c *LeadHandler) ReadIndContract(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"client_id"`
	}

	var IndReq req

	err := json.NewDecoder(r.Body).Decode(&IndReq)

	if err != nil {
		w.WriteHeader(401)
		json.NewEncoder(w).Encode(map[string]error{
			"err": err,
		})
		return
	}
	data, err := c.services.ReadContractIndService(r.Context(), IndReq.Id)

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

func (c *LeadHandler) CreateLead(w http.ResponseWriter, r *http.Request) {
	var lead entities.Lead

	err := json.NewDecoder(r.Body).Decode(&lead)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := c.services.CreateLeadService(r.Context(), lead)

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

func (c *LeadHandler) ReadLeads(w http.ResponseWriter, r *http.Request) {
	data, err := c.services.ReadLeadsService(r.Context())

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

func (c *LeadHandler) ReadLead(w http.ResponseWriter, r *http.Request) {

	type req struct {
		Id string `json:"id"`
	}

	var leadReq req

	err := json.NewDecoder(r.Body).Decode(&leadReq)
	data, err := c.services.ReadLeadService(r.Context(), leadReq.Id)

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

func (c *LeadHandler) UpdateLead(w http.ResponseWriter, r *http.Request) {
	var lead entities.Lead

	err := json.NewDecoder(r.Body).Decode(&lead)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := c.services.UpdateLeadsService(r.Context(), lead)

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

func (c *LeadHandler) DeleteLead(w http.ResponseWriter, r *http.Request) {

	type req struct {
		Id string `json:"id"`
	}

	var leadReq req

	err := json.NewDecoder(r.Body).Decode(&leadReq)
	data, err := c.services.DeleteLeadsService(r.Context(), leadReq.Id)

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
