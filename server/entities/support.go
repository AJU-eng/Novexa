package entities

import "time"

// Support ticket statuses, priorities and sender types.
//
// The tables carry CHECK constraints for these values, so these constants are
// the single place the API spells them, and the service validates against them
// before a query has to.
const (
	TicketStatusOpen          = "OPEN"
	TicketStatusPendingClient = "PENDING_CLIENT"
	TicketStatusResolved      = "RESOLVED"

	TicketPriorityLow      = "LOW"
	TicketPriorityNormal   = "NORMAL"
	TicketPriorityHigh     = "HIGH"
	TicketPriorityCritical = "CRITICAL"

	SenderTypeAgent  = "AGENT"
	SenderTypeClient = "CLIENT"
)

// SLA metrics a target can be measured against. The monitoring screen switches
// on this to decide which number to put next to target_value.
const (
	SLAMetricFirstResponse     = "FIRST_RESPONSE"
	SLAMetricResolution        = "RESOLUTION"
	SLAMetricResolution24H     = "RESOLUTION_24H"
	SLAMetricAvailability      = "AVAILABILITY"
	SLAMetricMaintenanceNotice = "MAINTENANCE_NOTICE"
)

// SLA units. Kept separate from the numeric target so a measurement can be
// compared without parsing a formatted string.
const (
	SLAUnitMinutes = "MINUTES"
	SLAUnitHours   = "HOURS"
	SLAUnitPercent = "PERCENT"
	SLAUnitDays    = "DAYS"
)

// The reporting periods offered on the SLA screen.
const (
	SLAPeriodThisMonth   = "this_month"
	SLAPeriodLastMonth   = "last_month"
	SLAPeriodThisQuarter = "this_quarter"
)

// SupportTicket is a row of support_tickets as stored.
//
// ClientID, AssignedTo and CreatedBy are strings because clients.id and
// employees.id are both VARCHAR(50) in this schema. An earlier draft of this
// entity typed them as uuid.UUID, which does not match either table.
type SupportTicket struct {
	ID          string     `json:"id"`
	TicketNo    string     `json:"ticket_no"`
	ClientID    string     `json:"client_id"`
	Title       string     `json:"title"`
	Description *string    `json:"description"`
	Priority    string     `json:"priority"`
	Severity    int        `json:"severity"`
	Status      string     `json:"status"`
	AssignedTo  *string    `json:"assigned_to"`
	CreatedBy   *string    `json:"created_by"`
	CreatedAt   *time.Time `json:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at"`
	ResolvedAt  *time.Time `json:"resolved_at"`

	// Not stored on the row: the SLA deadlines the monitoring screen grades
	// against, kept beside the ticket so the service can compute them once and
	// the read path never has to.
	FirstResponseAt *time.Time `json:"first_response_at"`
	DueAt           *time.Time `json:"due_at"`
	ResolveDueAt    *time.Time `json:"resolve_due_at"`
}

// TicketMessage is one line of a conversation.
//
// Read reports whether the other side has seen it, and Mine whether the signed
// in support agent wrote it. Both are resolved per viewer in the service, which
// is the only layer that knows who is asking, so the client never has to work
// out message alignment itself.
type TicketMessage struct {
	ID         string     `json:"id"`
	TicketID   string     `json:"ticket_id"`
	SenderType string     `json:"sender_type"`
	SenderID   *string    `json:"sender_id"`
	Message    string     `json:"message"`
	ReadAt     *time.Time `json:"read_at"`
	CreatedAt  *time.Time `json:"created_at"`

	Read bool   `json:"read"`
	Mine bool   `json:"mine"`
	Day  string `json:"day"`
}

// SupportAgent is an employee the support queue can be worked by.
//
// Online is derived rather than stored: an agent counts as online when their
// most recent message on any ticket is recent enough to be a working session.
// That is a deliberate simplification, and it is why there is no presence
// table to keep in step.
type SupportAgent struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Role   string `json:"role"`
	Online bool   `json:"online"`
}

// SupportConversation is a ticket dressed for the chat list: who it is with,
// which agent owns it, how many messages are waiting, and the full thread.
type SupportConversation struct {
	ID              string          `json:"id"`
	TicketNo        string          `json:"ticket_no"`
	ClientID        string          `json:"client_id"`
	ClientName      string          `json:"client_name"`
	Subject         string          `json:"subject"`
	AgentID         *string         `json:"agent_id"`
	Status          string          `json:"status"`
	Priority        string          `json:"priority"`
	Severity        int             `json:"severity"`
	Unread          int             `json:"unread"`
	LastMessageAt   string          `json:"last_message_at"`
	Preview         string          `json:"preview"`
	CreatedAt       *time.Time      `json:"created_at"`
	FirstResponseAt *time.Time      `json:"first_response_at"`
	DueAt           *time.Time      `json:"due_at"`
	ResolveDueAt    *time.Time      `json:"resolve_due_at"`
	ResolvedAt      *time.Time      `json:"resolved_at"`
	Messages        []TicketMessage `json:"messages"`
}

// SLATarget is a row of sla_targets.
type SLATarget struct {
	ID          string  `json:"id"`
	Label       string  `json:"label"`
	Note        *string `json:"note"`
	Metric      string  `json:"metric"`
	TargetValue float64 `json:"target_value"`
	Unit        string  `json:"unit"`
	Severity    *int    `json:"severity"`
	SortOrder   int     `json:"sort_order"`
}

// SLATargetReading is one row of the Commitment Targets table: a target beside
// the measurement it produced for the selected period, and whether that
// measurement is inside it.
type SLATargetReading struct {
	Label   string  `json:"label"`
	Note    string  `json:"note"`
	Target  string  `json:"target"`
	Actual  string  `json:"actual"`
	Status  string  `json:"status"`
	Numeric float64 `json:"numeric"`
	Goal    float64 `json:"goal"`
}

// SLAStat is a headline figure for the period. Tone and Trend are presentation
// decided server side so every caller colours the same number the same way.
type SLAStat struct {
	Label string   `json:"label"`
	Value string   `json:"value"`
	Hint  string   `json:"hint"`
	Tone  string   `json:"tone"`
	Trend *float64 `json:"trend"`
}

// SLASummary is the compact compliance strip under the headline figures.
type SLASummary struct {
	Compliance float64 `json:"compliance"`
	Breaches   int     `json:"breaches"`
	InSla      int     `json:"in_sla"`
	Total      int     `json:"total"`
}

// SLAAttentionItem is a commitment that is close to breaching, or already has.
// The dashboard needs to know both how far off it is and whether it has already
// gone, so Breached is carried separately from the label.
type SLAAttentionItem struct {
	ID       string `json:"id"`
	Title    string `json:"title"`
	DueLabel string `json:"due_label"`
	TimeLeft string `json:"time_left"`
	Breached bool   `json:"breached"`
	TicketID string `json:"ticket_id"`
}

// SLAUptimePoint is one bar of the availability chart.
type SLAUptimePoint struct {
	Label       string  `json:"label"`
	Value       float64 `json:"value"`
	PeriodStart string  `json:"period_start"`
}

// SLAPeriodOption is one entry of the period dropdown.
type SLAPeriodOption struct {
	Key   string `json:"key"`
	Label string `json:"label"`
}

// SLAResponse is everything the SLA tab needs, in one payload, so the screen
// makes a single request when the period changes rather than one per card.
type SLAResponse struct {
	Period    string             `json:"period"`
	Periods   []SLAPeriodOption  `json:"periods"`
	Stats     []SLAStat          `json:"stats"`
	Summary   SLASummary         `json:"summary"`
	Targets   []SLATargetReading `json:"targets"`
	Attention []SLAAttentionItem `json:"attention"`
	Uptime    []SLAUptimePoint   `json:"uptime"`
	Goal      float64            `json:"goal"`
}

// SupportChatResponse is the payload behind the Chat tab.
type SupportChatResponse struct {
	Conversations []SupportConversation `json:"conversations"`
	Agents        []SupportAgent        `json:"agents"`
}
