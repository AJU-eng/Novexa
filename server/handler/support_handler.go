package handler

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"myapp/entities"
	middlewares "myapp/middleware"
	"myapp/services"
)

type SupportHandler struct {
	service *services.SupportServices
}

func NewSupportHandler(
	service *services.SupportServices,
) *SupportHandler {
	return &SupportHandler{
		service: service,
	}
}

// supportErrorStatus separates a rejected payload or a missing ticket from a
// database failure, so a bad request reads as a 400 instead of a server error.
func supportErrorStatus(err error) int {
	if errors.Is(err, services.ErrInvalidTicket) ||
		errors.Is(err, services.ErrTicketNotFound) ||
		errors.Is(err, sql.ErrNoRows) ||
		strings.Contains(err.Error(), "not found") {
		return http.StatusBadRequest
	}

	return http.StatusInternalServerError
}

// userIDFromRequest returns the signed in user id, or "" when the route was
// reached without one.
func userIDFromRequest(r *http.Request) string {
	userID, _ := r.Context().Value(middlewares.UserIDKey).(string)

	return userID
}

// viewerFromRequest decides which side of a conversation the caller is.
//
// A support agent works the queue from the support section and reads as AGENT;
// a client signed into the portal reads as CLIENT. The same endpoints serve
// both, because a conversation is the same conversation from either side.
//
// The role comes from the signed access token the middleware put in the
// context, never from a request header, so a client cannot present itself as an
// agent by sending one.
func viewerFromRequest(r *http.Request) string {
	role, _ := r.Context().Value(middlewares.UserRoleKey).(string)

	if strings.EqualFold(strings.TrimSpace(role), "Client") {
		return entities.SenderTypeClient
	}

	return entities.SenderTypeAgent
}

// Chat returns the whole queue for the Chat tab: every conversation with its
// thread, plus the agents who can be shown on a conversation header.
func (h *SupportHandler) Chat(w http.ResponseWriter, r *http.Request) {
	response, err := h.service.Chat(r.Context(), viewerFromRequest(r), userIDFromRequest(r))

	if err != nil {
		respondError(w, supportErrorStatus(err), err.Error())
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    response,
	})
}

// SLA returns every figure the SLA tab draws, for one reporting period.
func (h *SupportHandler) SLA(w http.ResponseWriter, r *http.Request) {
	period := r.URL.Query().Get("period")

	response, err := h.service.SLA(r.Context(), period)

	if err != nil {
		respondError(w, supportErrorStatus(err), err.Error())
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"data":    response,
	})
}

func (h *SupportHandler) CreateTicket(w http.ResponseWriter, r *http.Request) {
	var ticket entities.SupportTicket

	if err := json.NewDecoder(r.Body).Decode(&ticket); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	// An employee raising a ticket from the support section speaks as an
	// agent. A client raising one from the portal speaks as the client, so
	// CreatedBy is only populated for agents.
	if viewerFromRequest(r) == entities.SenderTypeAgent {
		if userID := userIDFromRequest(r); userID != "" {
			ticket.CreatedBy = &userID
		}
	}

	created, err := h.service.CreateTicket(r.Context(), ticket)

	if err != nil {
		respondError(w, supportErrorStatus(err), err.Error())
		return
	}

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"success": true,
		"message": created.TicketNo + " created",
		"data":    created,
	})
}

// sendMessageRequest is the body of a reply.
type sendMessageRequest struct {
	TicketID string `json:"ticket_id"`
	Message  string `json:"message"`
}

func (h *SupportHandler) SendMessage(w http.ResponseWriter, r *http.Request) {
	var request sendMessageRequest

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	senderType := viewerFromRequest(r)
	senderID := ""

	// A client's identifier is a clients.id and an agent's is an employees.id,
	// but both arrive in the same signed in user id, so the sender is simply
	// whoever is posting.
	if userID := userIDFromRequest(r); userID != "" {
		senderID = userID
	}

	message, err := h.service.SendMessage(
		r.Context(),
		strings.TrimSpace(request.TicketID),
		senderType,
		senderID,
		request.Message,
	)

	if err != nil {
		respondError(w, supportErrorStatus(err), err.Error())
		return
	}

	message.Mine = true

	respondJSON(w, http.StatusCreated, map[string]interface{}{
		"success": true,
		"data":    message,
	})
}

// ticketActionRequest is the body of a status change or a claim. The id is
// read from the URL when present, so the field is only a fallback.
type ticketActionRequest struct {
	TicketID string `json:"ticket_id"`
	Status   string `json:"status"`
	AgentID  string `json:"agent_id"`
}

func (h *SupportHandler) SetTicketStatus(w http.ResponseWriter, r *http.Request) {
	var request ticketActionRequest

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	ticketID := strings.TrimSpace(request.TicketID)

	if ticketID == "" {
		respondError(w, http.StatusBadRequest, "a ticket is required")
		return
	}

	if err := h.service.SetTicketStatus(
		r.Context(),
		ticketID,
		request.Status,
	); err != nil {
		respondError(w, supportErrorStatus(err), err.Error())
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "Ticket updated",
	})
}

func (h *SupportHandler) ClaimTicket(w http.ResponseWriter, r *http.Request) {
	var request ticketActionRequest

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	ticketID := strings.TrimSpace(request.TicketID)
	agentID := strings.TrimSpace(request.AgentID)

	// Claiming with no agent named means "mine", so the signed in employee is
	// used. That is the common case from the chat header.
	if agentID == "" {
		agentID = userIDFromRequest(r)
	}

	if err := h.service.AssignTicket(r.Context(), ticketID, agentID); err != nil {
		respondError(w, supportErrorStatus(err), err.Error())
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "Ticket assigned",
	})
}

// markReadRequest is the body of a read receipt.
type markReadRequest struct {
	TicketID string `json:"ticket_id"`
}

// MarkRead clears the unread badge on a thread the viewer has opened.
func (h *SupportHandler) MarkRead(w http.ResponseWriter, r *http.Request) {
	var request markReadRequest

	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := h.service.MarkThreadRead(
		r.Context(),
		strings.TrimSpace(request.TicketID),
		viewerFromRequest(r),
	); err != nil {
		respondError(w, supportErrorStatus(err), err.Error())
		return
	}

	respondJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
	})
}
