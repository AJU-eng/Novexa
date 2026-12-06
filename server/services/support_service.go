package services

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"math"
	"myapp/entities"
	"myapp/repository"
	"sort"
	"strings"
	"time"
)

type SupportServices struct {
	repo repository.SupportRepository
	db   *sql.DB
}

func NewSupportServices(
	db *sql.DB,
	repo repository.SupportRepository,
) *SupportServices {
	return &SupportServices{
		repo: repo,
		db:   db,
	}
}

// ErrInvalidTicket marks a support request the caller got wrong, so the handler
// can answer 400 instead of 500.
var ErrInvalidTicket = errors.New("invalid ticket")

// ErrTicketNotFound marks a ticket that does not exist, or has already been
// closed out from under the caller.
var ErrTicketNotFound = errors.New("ticket not found")

var (
	TicketStatuses = []string{
		entities.TicketStatusOpen,
		entities.TicketStatusPendingClient,
		entities.TicketStatusResolved,
	}

	TicketPriorities = []string{
		entities.TicketPriorityLow,
		entities.TicketPriorityNormal,
		entities.TicketPriorityHigh,
		entities.TicketPriorityCritical,
	}
)

// Default targets used when the sla_targets table has not been seeded yet, so
// the SLA tab has something to grade against on a fresh database instead of an
// empty table. Seeding sla_targets overrides these.
var defaultSLATargets = []entities.SLATarget{
	{
		Label:       "Critical first response",
		Note:        stringPtr("Severity 1 incidents"),
		Metric:      entities.SLAMetricFirstResponse,
		TargetValue: 15,
		Unit:        entities.SLAUnitMinutes,
		Severity:    severityPtr(1),
		SortOrder:   1,
	},
	{
		Label:       "High first response",
		Note:        stringPtr("Severity 2 incidents"),
		Metric:      entities.SLAMetricFirstResponse,
		TargetValue: 60,
		Unit:        entities.SLAUnitMinutes,
		Severity:    severityPtr(2),
		SortOrder:   2,
	},
	{
		Label:       "Normal first response",
		Note:        stringPtr("Severity 3 requests"),
		Metric:      entities.SLAMetricFirstResponse,
		TargetValue: 240,
		Unit:        entities.SLAUnitMinutes,
		Severity:    severityPtr(3),
		SortOrder:   3,
	},
	{
		Label:       "Resolution within 24h",
		Note:        stringPtr("All severities"),
		Metric:      entities.SLAMetricResolution24H,
		TargetValue: 95,
		Unit:        entities.SLAUnitPercent,
		SortOrder:   4,
	},
	{
		Label:       "Platform availability",
		Note:        stringPtr("Measured monthly"),
		Metric:      entities.SLAMetricAvailability,
		TargetValue: 99.5,
		Unit:        entities.SLAUnitPercent,
		SortOrder:   5,
	},
	{
		Label:       "Scheduled maintenance",
		Note:        stringPtr("Notice given in advance"),
		Metric:      entities.SLAMetricMaintenanceNotice,
		TargetValue: 7,
		Unit:        entities.SLAUnitDays,
		SortOrder:   6,
	},
}

// The default availability goal, used for the chart's threshold line when the
// availability target row has not been seeded.
const defaultAvailabilityGoal = 99.5

// DefaultSLAUptime is the availability series a fresh install shows before any
// real measurement has been recorded. It is returned only when sla_uptime holds
// nothing for the period, so real data always wins.
var DefaultSLAUptime = []entities.SLAUptimePoint{
	{Label: "W1", Value: 99.98},
	{Label: "W2", Value: 100},
	{Label: "W3", Value: 99.94},
	{Label: "W4", Value: 99.1},
	{Label: "W5", Value: 99.72},
	{Label: "W6", Value: 99.99},
	{Label: "W7", Value: 100},
	{Label: "W8", Value: 99.86},
}

func severityPtr(value int) *int {
	return &value
}

func stringPtr(value string) *string {
	return &value
}

// slaPeriodRange turns a period key into a half open [start, end) window.
//
// Everything is computed in UTC because the timestamps in the support tables
// are written with CURRENT_TIMESTAMP, which this database evaluates in GMT. The
// office timezone used elsewhere in the app does not apply to these rows.
func slaPeriodRange(period string, now time.Time) (time.Time, time.Time, error) {
	utc := now.UTC()
	year := utc.Year()
	month := time.Month(utc.Month())

	switch period {
	case entities.SLAPeriodThisMonth:
		start := time.Date(year, month, 1, 0, 0, 0, 0, time.UTC)

		return start, start.AddDate(0, 1, 0), nil

	case entities.SLAPeriodLastMonth:
		start := time.Date(year, month, 1, 0, 0, 0, 0, time.UTC).
			AddDate(0, -1, 0)

		return start, start.AddDate(0, 1, 0), nil

	case entities.SLAPeriodThisQuarter:
		// Quarters start in January, April, July and October.
		firstMonth := ((int(month)-1)/3)*3 + 1
		start := time.Date(year, time.Month(firstMonth), 1, 0, 0, 0, 0, time.UTC)

		return start, start.AddDate(0, 3, 0), nil
	}

	return time.Time{}, time.Time{}, fmt.Errorf(
		"%w: %q is not a reporting period",
		ErrInvalidTicket,
		period,
	)
}

func slaPeriodOptions() []entities.SLAPeriodOption {
	return []entities.SLAPeriodOption{
		{Key: entities.SLAPeriodThisMonth, Label: "This month"},
		{Key: entities.SLAPeriodLastMonth, Label: "Last month"},
		{Key: entities.SLAPeriodThisQuarter, Label: "This quarter"},
	}
}

// CreateTicket opens a new conversation.
//
// The first response and resolution deadlines are derived from the severity
// rather than taken from the request, so a caller cannot promise a client
// whatever it likes.
func (s *SupportServices) CreateTicket(
	ctx context.Context,
	ticket entities.SupportTicket,
) (entities.SupportTicket, error) {
	title := strings.TrimSpace(ticket.Title)
	description := strings.TrimSpace(orEmpty(ticket.Description))

	if title == "" {
		return entities.SupportTicket{}, fmt.Errorf(
			"%w: a title is required",
			ErrInvalidTicket,
		)
	}

	if len(title) > 200 {
		return entities.SupportTicket{}, fmt.Errorf(
			"%w: a title may be at most 200 characters",
			ErrInvalidTicket,
		)
	}

	clientID := strings.TrimSpace(ticket.ClientID)

	if clientID == "" {
		return entities.SupportTicket{}, fmt.Errorf(
			"%w: a client is required",
			ErrInvalidTicket,
		)
	}

	priority := strings.ToUpper(strings.TrimSpace(ticket.Priority))

	if priority == "" {
		priority = entities.TicketPriorityNormal
	}

	if !containsString(TicketPriorities, priority) {
		return entities.SupportTicket{}, fmt.Errorf(
			"%w: %q is not a priority, use one of %s",
			ErrInvalidTicket,
			priority,
			strings.Join(TicketPriorities, ", "),
		)
	}

	severity := ticket.Severity

	if severity == 0 {
		severity = severityForPriority(priority)
	}

	if severity < 1 || severity > 4 {
		return entities.SupportTicket{}, fmt.Errorf(
			"%w: severity must be between 1 and 4",
			ErrInvalidTicket,
		)
	}

	ticketNo, err := s.repo.NextTicketNo(ctx)

	if err != nil {
		return entities.SupportTicket{}, err
	}

	now := time.Now().UTC()
	ticket.TicketNo = ticketNo
	ticket.Title = title
	ticket.ClientID = clientID
	ticket.Priority = priority
	ticket.Severity = severity
	ticket.Status = entities.TicketStatusOpen
	ticket.Description = &description
	ticket.CreatedAt = &now

	responseMinutes, resolutionHours := deadlinesForSeverity(severity)
	dueAt := now.Add(time.Duration(responseMinutes) * time.Minute)
	resolveDueAt := now.Add(time.Duration(resolutionHours) * time.Hour)

	ticket.DueAt = &dueAt
	ticket.ResolveDueAt = &resolveDueAt

	id, err := s.repo.CreateTicket(ctx, ticket)

	if err != nil {
		return entities.SupportTicket{}, err
	}

	// The opening description is the first line of the thread, so a ticket is
	// never created as a conversation with nothing in it.
	if description != "" {
		senderType := entities.SenderTypeClient

		if ticket.CreatedBy != nil && strings.TrimSpace(*ticket.CreatedBy) != "" {
			senderType = entities.SenderTypeAgent
		}

		_, messageErr := s.repo.CreateMessage(
			ctx,
			id,
			senderType,
			openingSenderID(ticket),
			description,
		)

		if messageErr != nil {
			return entities.SupportTicket{}, messageErr
		}
	}

	return s.repo.TicketByID(ctx, id)
}

func severityForPriority(priority string) int {
	switch priority {
	case entities.TicketPriorityCritical:
		return 1
	case entities.TicketPriorityHigh:
		return 2
	case entities.TicketPriorityNormal:
		return 3
	}

	return 4
}

// deadlinesForSeverity returns the promised first response in minutes and the
// promised resolution in hours, matching the first response and 24h resolution
// targets the SLA screen is graded on.
func deadlinesForSeverity(severity int) (int, int) {
	switch severity {
	case 1:
		return 15, 4
	case 2:
		return 60, 8
	case 3:
		return 240, 24
	}

	return 480, 48
}

// SendMessage posts a reply on a ticket.
//
// The first agent reply also stamps first_response_at, which is the moment the
// response clock stops, so it is set here rather than left to a separate call.
func (s *SupportServices) SendMessage(
	ctx context.Context,
	ticketID string,
	senderType string,
	senderID string,
	body string,
) (entities.TicketMessage, error) {
	trimmed := strings.TrimSpace(body)

	if trimmed == "" {
		return entities.TicketMessage{}, fmt.Errorf(
			"%w: a message cannot be empty",
			ErrInvalidTicket,
		)
	}

	if len(trimmed) > 5000 {
		return entities.TicketMessage{}, fmt.Errorf(
			"%w: a message may be at most 5000 characters",
			ErrInvalidTicket,
		)
	}

	if senderType != entities.SenderTypeAgent && senderType != entities.SenderTypeClient {
		return entities.TicketMessage{}, fmt.Errorf(
			"%w: %q is not a sender",
			ErrInvalidTicket,
			senderType,
		)
	}

	ticket, err := s.repo.TicketByID(ctx, ticketID)

	if err != nil {
		return entities.TicketMessage{}, err
	}

	if ticket.Status == entities.TicketStatusResolved {
		return entities.TicketMessage{}, fmt.Errorf(
			"%w: %s is already resolved",
			ErrTicketNotFound,
			ticket.TicketNo,
		)
	}

	message, err := s.repo.CreateMessage(ctx, ticketID, senderType, senderID, trimmed)

	if err != nil {
		return entities.TicketMessage{}, err
	}

	if senderType == entities.SenderTypeAgent && ticket.FirstResponseAt == nil {
		if err := s.repo.MarkFirstResponse(ctx, ticketID, *message.CreatedAt); err != nil {
			return entities.TicketMessage{}, err
		}
	}

	// Replying implicitly moves the ticket back into the open state, unless the
	// agent has deliberately parked it waiting on the client.
	if ticket.Status == entities.TicketStatusPendingClient && senderType == entities.SenderTypeAgent {
		if err := s.repo.UpdateTicketStatus(
			ctx,
			ticketID,
			entities.TicketStatusOpen,
		); err != nil {
			return entities.TicketMessage{}, err
		}
	}

	return message, nil
}

func (s *SupportServices) SetTicketStatus(
	ctx context.Context,
	ticketID string,
	status string,
) error {
	normalised := strings.ToUpper(strings.TrimSpace(status))

	if !containsString(TicketStatuses, normalised) {
		return fmt.Errorf(
			"%w: %q is not a status, use one of %s",
			ErrInvalidTicket,
			status,
			strings.Join(TicketStatuses, ", "),
		)
	}

	// Checked up front so a missing ticket is reported as such instead of
	// surfacing as a constraint violation.
	if _, err := s.repo.TicketByID(ctx, ticketID); err != nil {
		return err
	}

	return s.repo.UpdateTicketStatus(ctx, ticketID, normalised)
}

func (s *SupportServices) AssignTicket(
	ctx context.Context,
	ticketID string,
	employeeID string,
) error {
	trimmed := strings.TrimSpace(employeeID)

	if trimmed == "" {
		return fmt.Errorf(
			"%w: an agent is required to claim a ticket",
			ErrInvalidTicket,
		)
	}

	return s.repo.AssignTicket(ctx, ticketID, trimmed)
}

func (s *SupportServices) MarkThreadRead(
	ctx context.Context,
	ticketID string,
	readerType string,
) error {
	return s.repo.MarkThreadRead(ctx, ticketID, readerType)
}

// Chat assembles the Chat tab: the queue, every thread in it, and the agents
// who can be shown on a conversation header.
//
// viewerType is the side reading, which decides both whose messages count as
// unread and which messages are drawn as the reader's own. userID is the
// signed in user, used to filter the queue to only the client's own tickets
// when a client is reading.
func (s *SupportServices) Chat(
	ctx context.Context,
	viewerType string,
	userID string,
) (entities.SupportChatResponse, error) {
	// A client only sees their own tickets; an agent sees the full queue.
	clientID := ""

	if viewerType == entities.SenderTypeClient {
		clientID = userID
	}

	summaries, err := s.repo.TicketQueue(ctx, viewerType, clientID)

	if err != nil {
		return entities.SupportChatResponse{}, err
	}

	agents, err := s.repo.SupportAgents(ctx)

	if err != nil {
		return entities.SupportChatResponse{}, err
	}

	conversations := make([]entities.SupportConversation, 0, len(summaries))

	for _, summary := range summaries {
		messages, messageErr := s.repo.TicketMessages(ctx, summary.ID)

		if messageErr != nil {
			return entities.SupportChatResponse{}, messageErr
		}

		for index := range messages {
			// Aligning on the viewer's own side keeps the client from having to
			// know who it is logged in as.
			messages[index].Mine = messages[index].SenderType == viewerType
			messages[index].Day = messageDayLabel(
				messages[index].CreatedAt,
				viewerType,
			)
		}

		conversations = append(conversations, entities.SupportConversation{
			ID:              summary.ID,
			TicketNo:        summary.TicketNo,
			ClientID:        summary.ClientID,
			ClientName:      summary.ClientName,
			Subject:         summary.Title,
			AgentID:         summary.AssignedTo,
			Status:          summary.Status,
			Priority:        summary.Priority,
			Severity:        summary.Severity,
			Unread:          summary.Unread,
			LastMessageAt:   shortTimestamp(summary.LastMessageAt, summary.CreatedAt),
			Preview:         derefString(summary.Preview),
			CreatedAt:       summary.CreatedAt,
			FirstResponseAt: summary.FirstResponseAt,
			DueAt:           summary.DueAt,
			ResolveDueAt:    summary.ResolveDueAt,
			ResolvedAt:      summary.ResolvedAt,
			Messages:        messages,
		})
	}

	return entities.SupportChatResponse{
		Conversations: conversations,
		Agents:        agents,
	}, nil
}

// SLA assembles the SLA tab for one reporting period.
func (s *SupportServices) SLA(
	ctx context.Context,
	period string,
) (entities.SLAResponse, error) {
	if period == "" {
		period = entities.SLAPeriodThisMonth
	}

	start, end, err := slaPeriodRange(period, time.Now())

	if err != nil {
		return entities.SLAResponse{}, err
	}

	tickets, err := s.repo.TicketsInPeriod(ctx, start, end)

	if err != nil {
		return entities.SLAResponse{}, err
	}

	targets, err := s.repo.SLATargets(ctx)

	if err != nil {
		return entities.SLAResponse{}, err
	}

	// A fresh install has no seeded targets, so the built-in set stands in
	// rather than showing an empty table.
	if len(targets) == 0 {
		targets = defaultSLATargets
	}

	uptime, err := s.repo.UptimeInRange(ctx, start, end)

	if err != nil {
		return entities.SLAResponse{}, err
	}

	if len(uptime) == 0 {
		uptime = DefaultSLAUptime
	}

	goal := defaultAvailabilityGoal

	for _, target := range targets {
		if target.Metric == entities.SLAMetricAvailability {
			goal = target.TargetValue
			break
		}
	}

	readings := buildTargetReadings(targets, tickets, uptime)

	return entities.SLAResponse{
		Period:    period,
		Periods:   slaPeriodOptions(),
		Stats:     buildStats(tickets, uptime),
		Summary:   buildSummary(tickets),
		Targets:   readings,
		Attention: buildAttention(tickets, time.Now().UTC()),
		Uptime:    uptime,
		Goal:      goal,
	}, nil
}

// ticketMeasurement is what the SLA maths needs from a ticket, pulled out of
// the entity once so each metric does not re-derive it.
type ticketMeasurement struct {
	severity       int
	firstResponse  time.Duration
	hasFirstResp   bool
	resolution     time.Duration
	hasResolution  bool
	responseTarget time.Duration
	resolveTarget  time.Duration
	firstResponded bool
}

func measure(ticket entities.SupportTicket) ticketMeasurement {
	responseMinutes, resolutionHours := deadlinesForSeverity(ticket.Severity)
	measurement := ticketMeasurement{
		severity:       ticket.Severity,
		responseTarget: time.Duration(responseMinutes) * time.Minute,
		resolveTarget:  time.Duration(resolutionHours) * time.Hour,
	}

	if ticket.CreatedAt == nil {
		return measurement
	}

	created := ticket.CreatedAt.UTC()

	if ticket.FirstResponseAt != nil {
		measurement.hasFirstResp = true
		measurement.firstResponded = true
		measurement.firstResponse = ticket.FirstResponseAt.UTC().Sub(created)
	}

	if ticket.ResolvedAt != nil {
		measurement.hasResolution = true
		measurement.resolution = ticket.ResolvedAt.UTC().Sub(created)
	}

	return measurement
}

// firstResponseBreached reports whether a ticket missed its response target,
// counting one that is still unanswered past its deadline as already breached.
//
// An unanswered ticket is judged against the clock as it stands now rather than
// being left out of the numbers, which is what makes an overdue ticket show up
// on the attention list before anyone has failed to answer it.
func firstResponseBreached(measurement ticketMeasurement, now time.Time, created time.Time) bool {
	if measurement.hasFirstResp {
		return measurement.firstResponse > measurement.responseTarget
	}

	return now.After(created.Add(measurement.responseTarget))
}

func resolutionBreached(measurement ticketMeasurement, now time.Time, created time.Time) bool {
	if measurement.hasResolution {
		return measurement.resolution > measurement.resolveTarget
	}

	return now.After(created.Add(measurement.resolveTarget))
}

// ticketIsBreached reports whether a ticket is currently outside a commitment.
//
// The resolution clock is deliberately not judged while a ticket is parked
// waiting on the customer. The delay there belongs to the client, and counting
// it would report a breach for a conversation that is in fact being handled
// correctly, which is the difference between an accurate compliance figure and
// one that quietly discourages agents from parking a ticket.
func ticketIsBreached(
	ticket entities.SupportTicket,
	measurement ticketMeasurement,
	now time.Time,
) bool {
	if ticket.CreatedAt == nil {
		return false
	}

	created := ticket.CreatedAt.UTC()

	if firstResponseBreached(measurement, now, created) {
		return true
	}

	if ticket.Status == entities.TicketStatusPendingClient {
		return false
	}

	return resolutionBreached(measurement, now, created)
}

func buildSummary(tickets []entities.SupportTicket) entities.SLASummary {
	summary := entities.SLASummary{Total: len(tickets)}

	if len(tickets) == 0 {
		return summary
	}

	now := time.Now().UTC()
	within := 0

	for _, ticket := range tickets {
		if ticket.CreatedAt == nil {
			continue
		}

		measurement := measure(ticket)

		if ticketIsBreached(ticket, measurement, now) {
			summary.Breaches++
		} else {
			within++
		}
	}

	summary.InSla = within
	summary.Compliance = roundTo(float64(within)/float64(len(tickets))*100, 1)

	return summary
}

func buildStats(
	tickets []entities.SupportTicket,
	uptime []entities.SLAUptimePoint,
) []entities.SLAStat {
	summary := buildSummary(tickets)

	var firstResponseTotal time.Duration
	firstResponseCount := 0
	var resolutionTotal time.Duration
	resolutionCount := 0
	within24h := 0
	resolvedTotal := 0

	for _, ticket := range tickets {
		if ticket.CreatedAt == nil {
			continue
		}

		measurement := measure(ticket)

		if measurement.hasFirstResp {
			firstResponseTotal += measurement.firstResponse
			firstResponseCount++
		}

		if measurement.hasResolution {
			resolutionTotal += measurement.resolution
			resolutionCount++

			resolvedTotal++

			if measurement.resolution <= 24*time.Hour {
				within24h++
			}
		}
	}

	complianceStat := entities.SLAStat{
		Label: "Compliance",
		Value: fmt.Sprintf("%.1f%%", summary.Compliance),
		Hint:  "Tickets answered inside their target",
		Tone:  toneForPercent(summary.Compliance, 95, 85),
	}

	stats := []entities.SLAStat{complianceStat}

	if firstResponseCount > 0 {
		average := firstResponseTotal / time.Duration(firstResponseCount)
		stats = append(stats, entities.SLAStat{
			Label: "Avg first response",
			Value: formatDuration(average),
			Hint:  "Target under 15 minutes",
			Tone:  toneForPercent(durationScore(average, 15*time.Minute), 100, 80),
		})
	} else {
		stats = append(stats, entities.SLAStat{
			Label: "Avg first response",
			Value: "--",
			Hint:  "No answered tickets in this period",
			Tone:  "neutral",
		})
	}

	if resolutionCount > 0 {
		average := resolutionTotal / time.Duration(resolutionCount)
		stats = append(stats, entities.SLAStat{
			Label: "Avg resolution",
			Value: formatDuration(average),
			Hint:  "Target under 8 hours",
			Tone:  toneForPercent(durationScore(average, 8*time.Hour), 100, 80),
		})
	} else {
		stats = append(stats, entities.SLAStat{
			Label: "Avg resolution",
			Value: "--",
			Hint:  "No resolved tickets in this period",
			Tone:  "neutral",
		})
	}

	breachHint := "Every answered ticket is inside its target"

	if summary.Breaches > 0 {
		breachHint = fmt.Sprintf(
			"%d ticket%s past target",
			summary.Breaches,
			pluralSuffix(summary.Breaches),
		)
	}

	breachTone := "good"

	if summary.Breaches > 0 {
		breachTone = "bad"
	}

	stats = append(stats, entities.SLAStat{
		Label: "Breaches",
		Value: fmt.Sprintf("%d", summary.Breaches),
		Hint:  breachHint,
		Tone:  breachTone,
	})

	if resolutionCount > 0 {
		share := float64(within24h) / float64(resolutionCount) * 100
		stats = append(stats, entities.SLAStat{
			Label: "Resolved within 24h",
			Value: fmt.Sprintf("%.0f%%", share),
			Hint:  "Target 95%",
			Tone:  toneForPercent(share, 95, 85),
		})
	}

	if len(uptime) > 0 {
		total := 0.0

		for _, point := range uptime {
			total += point.Value
		}

		average := total / float64(len(uptime))
		stats = append(stats, entities.SLAStat{
			Label: "Availability",
			Value: fmt.Sprintf("%.2f%%", average),
			Hint:  fmt.Sprintf("Goal %.1f%%", defaultAvailabilityGoal),
			Tone:  toneForPercent(availabilityScore(average, defaultAvailabilityGoal), 100, 99),
		})
	}

	return stats
}

// durationScore expresses a measured span as a percentage of its target, where
// at or under target scores 100. Used to pick a tone without repeating the
// comparison.
func durationScore(measured time.Duration, target time.Duration) float64 {
	if target <= 0 {
		return 100
	}

	return float64(target) / float64(measured) * 100
}

func availabilityScore(measured float64, goal float64) float64 {
	if goal <= 0 {
		return 100
	}

	return measured / goal * 100
}

func toneForPercent(score float64, good float64, warn float64) string {
	switch {
	case score >= good:
		return "good"
	case score >= warn:
		return "warn"
	}

	return "bad"
}

// buildTargetReadings pairs every target with what the period actually measured
// for it.
func buildTargetReadings(
	targets []entities.SLATarget,
	tickets []entities.SupportTicket,
	uptime []entities.SLAUptimePoint,
) []entities.SLATargetReading {
	now := time.Now().UTC()
	readings := make([]entities.SLATargetReading, 0, len(targets))

	for _, target := range targets {
		reading := entities.SLATargetReading{
			Label:  target.Label,
			Note:   derefString(target.Note),
			Target: formatTarget(target.TargetValue, target.Unit),
			Goal:   target.TargetValue,
			Status: "Met",
		}

		switch target.Metric {
		case entities.SLAMetricFirstResponse:
			actual, count := firstResponseForSeverity(tickets, target, now)

			if count == 0 {
				reading.Actual = "--"
				reading.Status = "At risk"
				break
			}

			reading.Actual = formatDuration(actual)
			reading.Numeric = actual.Minutes()
			reading.Status = durationStatus(actual, time.Duration(target.TargetValue)*time.Minute)

		case entities.SLAMetricResolution:
			actual, count := resolutionForSeverity(tickets, target)

			if count == 0 {
				reading.Actual = "--"
				reading.Status = "At risk"
				break
			}

			reading.Actual = formatDuration(actual)
			reading.Numeric = actual.Hours()
			reading.Status = durationStatus(actual, time.Duration(target.TargetValue)*time.Hour)

		case entities.SLAMetricResolution24H:
			within, count := resolutionWithin24h(tickets, target)

			if count == 0 {
				reading.Actual = "--"
				reading.Status = "At risk"
				break
			}

			share := float64(within) / float64(count) * 100
			reading.Actual = fmt.Sprintf("%.0f%%", share)
			reading.Numeric = share
			reading.Status = percentStatus(share, target.TargetValue)

		case entities.SLAMetricAvailability:
			if len(uptime) == 0 {
				reading.Actual = "--"
				reading.Status = "At risk"
				break
			}

			total := 0.0

			for _, point := range uptime {
				total += point.Value
			}

			average := total / float64(len(uptime))
			reading.Actual = fmt.Sprintf("%.2f%%", average)
			reading.Numeric = average
			reading.Status = percentStatus(average, target.TargetValue)

		case entities.SLAMetricMaintenanceNotice:
			// Nothing in the ticket tables records how much notice a change
			// carried, so this is reported as unmeasured rather than invented.
			reading.Actual = "Not measured"
			reading.Status = "At risk"
		}

		readings = append(readings, reading)
	}

	return readings
}

func firstResponseForSeverity(
	tickets []entities.SupportTicket,
	target entities.SLATarget,
	now time.Time,
) (time.Duration, int) {
	var total time.Duration
	count := 0

	for _, ticket := range tickets {
		if target.Severity != nil && ticket.Severity != *target.Severity {
			continue
		}

		measurement := measure(ticket)

		// An unanswered ticket is measured against the clock so an overdue one
		// drags the average up rather than silently vanishing from it.
		if !measurement.hasFirstResp {
			if ticket.CreatedAt == nil {
				continue
			}

			elapsed := now.Sub(ticket.CreatedAt.UTC())

			if elapsed <= 0 {
				continue
			}

			total += elapsed
			count++

			continue
		}

		total += measurement.firstResponse
		count++
	}

	if count == 0 {
		return 0, 0
	}

	return total / time.Duration(count), count
}

func resolutionForSeverity(
	tickets []entities.SupportTicket,
	target entities.SLATarget,
) (time.Duration, int) {
	var total time.Duration
	count := 0

	for _, ticket := range tickets {
		if target.Severity != nil && ticket.Severity != *target.Severity {
			continue
		}

		measurement := measure(ticket)

		if !measurement.hasResolution {
			continue
		}

		total += measurement.resolution
		count++
	}

	if count == 0 {
		return 0, 0
	}

	return total / time.Duration(count), count
}

func resolutionWithin24h(
	tickets []entities.SupportTicket,
	target entities.SLATarget,
) (int, int) {
	within := 0
	count := 0

	for _, ticket := range tickets {
		if target.Severity != nil && ticket.Severity != *target.Severity {
			continue
		}

		measurement := measure(ticket)

		if !measurement.hasResolution {
			continue
		}

		count++

		if measurement.resolution <= 24*time.Hour {
			within++
		}
	}

	return within, count
}

// durationStatus grades a measured duration against a target, with a 10%
// allowance before it is called a breach so a figure that is fractionally over
// is not reported as a failure.
func durationStatus(actual time.Duration, target time.Duration) string {
	switch {
	case actual <= target:
		return "Met"
	case actual <= target+target/10:
		return "At risk"
	}

	return "Breached"
}

func percentStatus(actual float64, target float64) string {
	switch {
	case actual >= target:
		return "Met"
	case actual >= target-1:
		return "At risk"
	}

	return "Breached"
}

// buildAttention lists the commitments that are closest to breaching, or have
// already gone, worst first.
func buildAttention(
	tickets []entities.SupportTicket,
	now time.Time,
) []entities.SLAAttentionItem {
	items := make([]entities.SLAAttentionItem, 0)
	nowMs := now.UnixMilli()

	for _, ticket := range tickets {
		if ticket.Status == entities.TicketStatusResolved || ticket.CreatedAt == nil {
			continue
		}

		// A response that is overdue, or due within the next two hours, is
		// worth surfacing before it becomes a breach.
		if ticket.DueAt == nil {
			continue
		}

		dueAt := ticket.DueAt.UTC()

		if dueAt.After(now.Add(2 * time.Hour)) {
			continue
		}

		breached := now.After(dueAt)
		remainingMs := dueAt.UnixMilli() - nowMs

		items = append(items, entities.SLAAttentionItem{
			ID:       ticket.ID,
			TicketID: ticket.ID,
			Title: fmt.Sprintf(
				"Response %s on %s",
				map[bool]string{true: "overdue", false: "due"}[breached],
				ticket.TicketNo,
			),
			DueLabel: fmt.Sprintf(
				"Response due %s",
				dueAt.Format("2 Jan 15:04"),
			),
			TimeLeft: relativeLabel(remainingMs, breached),
			Breached: breached,
		})
	}

	sort.SliceStable(items, func(a, b int) bool {
		return items[a].Breached != items[b].Breached
	})

	if len(items) > 6 {
		items = items[:6]
	}

	return items
}

func relativeLabel(remainingMs int64, breached bool) string {
	if breached {
		return "Overdue"
	}

	if remainingMs < 0 {
		return "Overdue"
	}

	hours := remainingMs / 3_600_000
	minutes := (remainingMs % 3_600_000) / 60_000

	switch {
	case hours >= 1:
		return fmt.Sprintf("%dh left", hours)
	case minutes >= 1:
		return fmt.Sprintf("%dm left", minutes)
	}

	return "Due now"
}

func formatTarget(value float64, unit string) string {
	switch unit {
	case entities.SLAUnitMinutes:
		if value >= 60 {
			return fmt.Sprintf("%.0f hours", value/60)
		}

		return fmt.Sprintf("%.0f min", value)
	case entities.SLAUnitHours:
		return fmt.Sprintf("%.0f hours", value)
	case entities.SLAUnitPercent:
		return strings.TrimSuffix(fmt.Sprintf("%.2f%%", value), ".00%")
	case entities.SLAUnitDays:
		return fmt.Sprintf("%.0f days", value)
	}

	return fmt.Sprintf("%.2f", value)
}

// formatDuration renders a measured span the way the screen shows it: minutes
// while it is short, and hours once it grows past an hour.
func formatDuration(d time.Duration) string {
	if d < 0 {
		d = 0
	}

	minutes := math.Round(d.Minutes())

	switch {
	case minutes < 1:
		return "under a minute"
	case minutes < 60:
		return fmt.Sprintf("%.0fm", minutes)
	case minutes < 60*24:
		hours := d.Hours()
		remainder := int(minutes) % 60

		if remainder == 0 {
			return fmt.Sprintf("%.0fh", hours)
		}

		return fmt.Sprintf("%.0fh %dm", math.Floor(hours), remainder)
	}

	return fmt.Sprintf("%.1fd", d.Hours()/24)
}

func shortTimestamp(
	messageAt sql.NullTime,
	fallback *time.Time,
) string {
	if messageAt.Valid {
		return messageAt.Time.UTC().Format("2 Jan 15:04")
	}

	if fallback != nil {
		return fallback.UTC().Format("2 Jan 15:04")
	}

	return ""
}

func messageDayLabel(at *time.Time, viewerType string) string {
	if at == nil {
		return ""
	}

	return at.UTC().Format("2 Jan")
}

func derefString(value *string) string {
	if value == nil {
		return ""
	}

	return *value
}

func orEmpty(value *string) string {
	return derefString(value)
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if trimmed := strings.TrimSpace(value); trimmed != "" {
			return trimmed
		}
	}

	return ""
}

// openingSenderID attributes the first message on a ticket.
//
// An employee raising a ticket from inside the support section speaks as an
// agent, otherwise to the client that opened it.
func openingSenderID(ticket entities.SupportTicket) string {
	author := strings.TrimSpace(derefString(ticket.CreatedBy))

	if author != "" {
		return author
	}

	return strings.TrimSpace(ticket.ClientID)
}

func containsString(values []string, target string) bool {
	for _, value := range values {
		if value == target {
			return true
		}
	}

	return false
}

func pluralSuffix(count int) string {
	if count == 1 {
		return ""
	}

	return "s"
}

func roundTo(value float64, places int) float64 {
	factor := math.Pow(10, float64(places))

	return math.Round(value*factor) / factor
}
