package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"myapp/entities"
	"time"
)

type PostgresSupportRepo struct {
	db *sql.DB
}

func NewSupportRepository(db *sql.DB) *PostgresSupportRepo {
	return &PostgresSupportRepo{
		db: db,
	}
}

var ErrSupportNotFound = errors.New("support record not found")

// ticketRow is a support_tickets row flattened out of its nullable columns.
// Scanning straight into the entity's *string and *time.Time pointers works,
// but the read queries below also need the same values for arithmetic, so they
// share this one shape instead of each declaring their own scan list.
type ticketRow struct {
	entities.SupportTicket

	FirstResponseAt sql.NullTime
	DueAt           sql.NullTime
	ResolveDueAt    sql.NullTime
	ResolvedAt      sql.NullTime
	CreatedAt       sql.NullTime
	UpdatedAt       sql.NullTime
	AssignedTo      sql.NullString
	CreatedBy       sql.NullString
	Description     sql.NullString
}

// ticketColumns is the shared select list for a bare ticket.
const ticketColumns = `id, ticket_no, client_id, title, description, priority,
	severity, status, assigned_to, created_by, first_response_at, resolved_at,
	due_at, resolve_due_at, created_at, updated_at`

// scanTicket reads one row selected with ticketColumns.
func scanTicket(scanner interface{ Scan(...interface{}) error }) (ticketRow, error) {
	var row ticketRow

	err := scanner.Scan(
		&row.ID,
		&row.TicketNo,
		&row.ClientID,
		&row.Title,
		&row.Description,
		&row.Priority,
		&row.Severity,
		&row.Status,
		&row.AssignedTo,
		&row.CreatedBy,
		&row.FirstResponseAt,
		&row.ResolvedAt,
		&row.DueAt,
		&row.ResolveDueAt,
		&row.CreatedAt,
		&row.UpdatedAt,
	)

	if err != nil {
		return ticketRow{}, err
	}

	row.SupportTicket.Description = nullStringPtr(row.Description)
	row.SupportTicket.AssignedTo = nullStringPtr(row.AssignedTo)
	row.SupportTicket.CreatedBy = nullStringPtr(row.CreatedBy)
	row.SupportTicket.FirstResponseAt = nullTimePtr(row.FirstResponseAt)
	row.SupportTicket.ResolvedAt = nullTimePtr(row.ResolvedAt)
	row.SupportTicket.DueAt = nullTimePtr(row.DueAt)
	row.SupportTicket.ResolveDueAt = nullTimePtr(row.ResolveDueAt)
	row.SupportTicket.CreatedAt = nullTimePtr(row.CreatedAt)
	row.SupportTicket.UpdatedAt = nullTimePtr(row.UpdatedAt)

	return row, nil
}

func nullStringPtr(value sql.NullString) *string {
	if !value.Valid {
		return nil
	}

	return &value.String
}

func nullTimePtr(value sql.NullTime) *time.Time {
	if !value.Valid {
		return nil
	}

	return &value.Time
}

type SupportRepository interface {
	NextTicketNo(ctx context.Context) (string, error)
	CreateTicket(ctx context.Context, ticket entities.SupportTicket) (string, error)
	TicketByID(ctx context.Context, id string) (entities.SupportTicket, error)
	TicketsInPeriod(ctx context.Context, start time.Time, end time.Time) ([]entities.SupportTicket, error)
	TicketQueue(ctx context.Context, readerType string, clientID string) ([]SupportTicketSummary, error)
	TicketMessages(ctx context.Context, ticketID string) ([]entities.TicketMessage, error)
	CreateMessage(ctx context.Context, ticketID string, senderType string, senderID string, body string) (entities.TicketMessage, error)
	MarkThreadRead(ctx context.Context, ticketID string, readerType string) error
	MarkFirstResponse(ctx context.Context, ticketID string, at time.Time) error
	UpdateTicketStatus(ctx context.Context, ticketID string, status string) error
	AssignTicket(ctx context.Context, ticketID string, employeeID string) error
	SupportAgents(ctx context.Context) ([]entities.SupportAgent, error)
	SLATargets(ctx context.Context) ([]entities.SLATarget, error)
	UptimeInRange(ctx context.Context, start time.Time, end time.Time) ([]entities.SLAUptimePoint, error)
	UpsertUptime(ctx context.Context, point entities.SLAUptimePoint, goal float64) error
}

// SupportTicketSummary is a ticket with the bits the chat list needs, which are
// aggregates over the message table rather than columns on the ticket.
//
// The nullable aggregate columns are exposed as pointers so the service layer
// does not have to import database/sql to unwrap them; the scan itself still
// reads them into sql.Null* locals.
type SupportTicketSummary struct {
	entities.SupportTicket

	ClientName    string
	AgentName     *string
	LastMessageAt sql.NullTime
	Preview       *string
	Unread        int
}

func (support_repo *PostgresSupportRepo) NextTicketNo(ctx context.Context) (string, error) {
	var next int

	// The counter row is locked for the rest of the transaction, so two
	// simultaneous ticket creations cannot read the same value. Reading MAX()
	// off the tickets table instead would race.
	err := support_repo.db.QueryRowContext(
		ctx,
		`update support_ticket_sequence
		 set last_value = last_value + 1
		 where id = 1
		 returning last_value`,
	).Scan(&next)

	if err != nil {
		return "", err
	}

	return fmt.Sprintf("TKT-%d", next), nil
}

func (support_repo *PostgresSupportRepo) CreateTicket(
	ctx context.Context,
	ticket entities.SupportTicket,
) (string, error) {
	var id string

	err := support_repo.db.QueryRowContext(
		ctx,
		`insert into support_tickets (
			ticket_no, client_id, title, description, priority, severity,
			status, assigned_to, created_by, due_at, resolve_due_at
		) values ($1,$2,$3,$4,$5,$6,'OPEN',$7,$8,$9,$10)
		returning id`,
		ticket.TicketNo,
		ticket.ClientID,
		ticket.Title,
		ticket.Description,
		ticket.Priority,
		ticket.Severity,
		ticket.AssignedTo,
		ticket.CreatedBy,
		ticket.DueAt,
		ticket.ResolveDueAt,
	).Scan(&id)

	if err != nil {
		return "", err
	}

	return id, nil
}

func (support_repo *PostgresSupportRepo) TicketByID(
	ctx context.Context,
	id string,
) (entities.SupportTicket, error) {
	row, err := scanTicket(support_repo.db.QueryRowContext(
		ctx,
		`select `+ticketColumns+` from support_tickets where id = $1`,
		id,
	))

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return entities.SupportTicket{}, ErrSupportNotFound
		}

		return entities.SupportTicket{}, err
	}

	return row.SupportTicket, nil
}

func (support_repo *PostgresSupportRepo) TicketsInPeriod(
	ctx context.Context,
	start time.Time,
	end time.Time,
) ([]entities.SupportTicket, error) {
	rows, err := support_repo.db.QueryContext(
		ctx,
		`select `+ticketColumns+`
		 from support_tickets
		 where created_at >= $1 and created_at < $2
		 order by created_at desc`,
		start,
		end,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	tickets := make([]entities.SupportTicket, 0)

	for rows.Next() {
		row, scanErr := scanTicket(rows)

		if scanErr != nil {
			return nil, scanErr
		}

		tickets = append(tickets, row.SupportTicket)
	}

	return tickets, rows.Err()
}

// TicketQueue returns every ticket with the conversation-list aggregates
// folded in: the client and agent names, a preview of the newest message, when
// that message landed, and how many messages the given side has not read.
//
// readerType is the side doing the reading (AGENT or CLIENT). Unread is counted
// against the other side's messages, so an agent sees the count of client
// messages still waiting on them.
func (support_repo *PostgresSupportRepo) TicketQueue(
	ctx context.Context,
	readerType string,
	clientID string,
) ([]SupportTicketSummary, error) {
	otherType := entities.SenderTypeAgent

	if readerType == entities.SenderTypeAgent {
		otherType = entities.SenderTypeClient
	}

	// When a client is viewing, restrict the queue to their own tickets.
	// An agent sees every ticket.
	clientFilter := ""
	args := []interface{}{otherType}

	if clientID != "" {
		clientFilter = " where t.client_id = $2"
		args = append(args, clientID)
	}

	query := `
		select t.id, t.ticket_no, t.client_id, t.title, t.description,
			t.priority, t.severity, t.status, t.assigned_to, t.created_by,
			t.first_response_at, t.resolved_at, t.due_at, t.resolve_due_at,
			t.created_at, t.updated_at,
			coalesce(l.name, c.id) as client_name,
			a.first_name || ' ' || coalesce(a.last_name, '') as agent_name,
			(
				select max(m.created_at) from ticket_messages m
				where m.ticket_id = t.id
			) as last_message_at,
			(
				select m.message from ticket_messages m
				where m.ticket_id = t.id
				order by m.created_at desc limit 1
			) as preview,
			(
				select count(*) from ticket_messages m
				where m.ticket_id = t.id
					and m.sender_type = $1
					and m.read_at is null
			) as unread
		from support_tickets t
		join clients c on c.id = t.client_id
		join leads l on l.id = c.lead_id
		left join employees a on a.id = t.assigned_to` + clientFilter + `
		order by coalesce(
			(select max(m.created_at) from ticket_messages m where m.ticket_id = t.id),
			t.created_at
		) desc`

	// clients holds only billing detail, so the readable name is reached
	// through the lead the client was converted from. Written as a single
	// statement so the correlated subqueries and the joins share one snapshot.
	rows, err := support_repo.db.QueryContext(ctx, query, args...)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	summaries := make([]SupportTicketSummary, 0)

	for rows.Next() {
		var summary SupportTicketSummary
		var description sql.NullString
		var createdBy sql.NullString
		var firstResponseAt sql.NullTime
		var resolvedAt sql.NullTime
		var dueAt sql.NullTime
		var resolveDueAt sql.NullTime
		var createdAt sql.NullTime
		var updatedAt sql.NullTime
		var assignedTo sql.NullString
		var agentName sql.NullString
		var preview sql.NullString

		scanErr := rows.Scan(
			&summary.ID,
			&summary.TicketNo,
			&summary.ClientID,
			&summary.Title,
			&description,
			&summary.Priority,
			&summary.Severity,
			&summary.Status,
			&assignedTo,
			&createdBy,
			&firstResponseAt,
			&resolvedAt,
			&dueAt,
			&resolveDueAt,
			&createdAt,
			&updatedAt,
			&summary.ClientName,
			&agentName,
			&summary.LastMessageAt,
			&preview,
			&summary.Unread,
		)

		if scanErr != nil {
			return nil, scanErr
		}

		summary.AgentName = nullStringPtr(agentName)
		summary.Preview = nullStringPtr(preview)
		summary.Description = nullStringPtr(description)
		summary.AssignedTo = nullStringPtr(assignedTo)
		summary.CreatedBy = nullStringPtr(createdBy)
		summary.FirstResponseAt = nullTimePtr(firstResponseAt)
		summary.ResolvedAt = nullTimePtr(resolvedAt)
		summary.DueAt = nullTimePtr(dueAt)
		summary.ResolveDueAt = nullTimePtr(resolveDueAt)
		summary.CreatedAt = nullTimePtr(createdAt)
		summary.UpdatedAt = nullTimePtr(updatedAt)

		summaries = append(summaries, summary)
	}

	return summaries, rows.Err()
}

func (support_repo *PostgresSupportRepo) TicketMessages(
	ctx context.Context,
	ticketID string,
) ([]entities.TicketMessage, error) {
	rows, err := support_repo.db.QueryContext(
		ctx,
		`select id, ticket_id, sender_type, sender_id, message, read_at, created_at
		 from ticket_messages
		 where ticket_id = $1
		 order by created_at asc`,
		ticketID,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	messages := make([]entities.TicketMessage, 0)

	for rows.Next() {
		var message entities.TicketMessage
		var senderID sql.NullString
		var readAt sql.NullTime
		var createdAt sql.NullTime

		scanErr := rows.Scan(
			&message.ID,
			&message.TicketID,
			&message.SenderType,
			&senderID,
			&message.Message,
			&readAt,
			&createdAt,
		)

		if scanErr != nil {
			return nil, scanErr
		}

		message.SenderID = nullStringPtr(senderID)
		message.ReadAt = nullTimePtr(readAt)
		message.CreatedAt = nullTimePtr(createdAt)
		message.Read = readAt.Valid

		messages = append(messages, message)
	}

	return messages, rows.Err()
}

func (support_repo *PostgresSupportRepo) CreateMessage(
	ctx context.Context,
	ticketID string,
	senderType string,
	senderID string,
	body string,
) (entities.TicketMessage, error) {
	var message entities.TicketMessage
	var nullableSender sql.NullString
	var readAt sql.NullTime
	var createdAt sql.NullTime

	err := support_repo.db.QueryRowContext(
		ctx,
		`insert into ticket_messages (ticket_id, sender_type, sender_id, message)
		 values ($1,$2,$3,$4)
		 returning id, ticket_id, sender_type, sender_id, message, read_at, created_at`,
		ticketID,
		senderType,
		nullableSenderID(senderID),
		body,
	).Scan(
		&message.ID,
		&message.TicketID,
		&message.SenderType,
		&nullableSender,
		&message.Message,
		&readAt,
		&createdAt,
	)

	if err != nil {
		return entities.TicketMessage{}, err
	}

	message.SenderID = nullStringPtr(nullableSender)
	message.ReadAt = nullTimePtr(readAt)
	message.CreatedAt = nullTimePtr(createdAt)

	return message, nil
}

func nullableSenderID(senderID string) interface{} {
	if senderID == "" {
		return nil
	}

	return senderID
}

func (support_repo *PostgresSupportRepo) MarkThreadRead(
	ctx context.Context,
	ticketID string,
	readerType string,
) error {
	senderType := entities.SenderTypeAgent

	if readerType == entities.SenderTypeAgent {
		senderType = entities.SenderTypeClient
	}

	_, err := support_repo.db.ExecContext(
		ctx,
		`update ticket_messages
		 set read_at = current_timestamp
		 where ticket_id = $1
			and sender_type = $2
			and read_at is null`,
		ticketID,
		senderType,
	)

	return err
}

func (support_repo *PostgresSupportRepo) MarkFirstResponse(
	ctx context.Context,
	ticketID string,
	at time.Time,
) error {
	// The COALESCE keeps whichever response landed first. Re-replying to a
	// ticket that was already answered must not restart its response clock.
	_, err := support_repo.db.ExecContext(
		ctx,
		`update support_tickets
		 set first_response_at = coalesce(first_response_at, $2)
		 where id = $1`,
		ticketID,
		at,
	)

	return err
}

func (support_repo *PostgresSupportRepo) UpdateTicketStatus(
	ctx context.Context,
	ticketID string,
	status string,
) error {
	// resolved_at is written here rather than by the caller so it always agrees
	// with the status transition, which the table's CHECK constraint enforces.
	_, err := support_repo.db.ExecContext(
		ctx,
		`update support_tickets
		 set status = $2,
			resolved_at = case when $2 = 'RESOLVED' then current_timestamp else null end
		 where id = $1`,
		ticketID,
		status,
	)

	return err
}

func (support_repo *PostgresSupportRepo) AssignTicket(
	ctx context.Context,
	ticketID string,
	employeeID string,
) error {
	result, err := support_repo.db.ExecContext(
		ctx,
		`update support_tickets set assigned_to = $2 where id = $1`,
		ticketID,
		employeeID,
	)

	if err != nil {
		return err
	}

	return rowsAffectedOrMissing(result, "ticket not found")
}

func rowsAffectedOrMissing(result sql.Result, message string) error {
	affected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if affected == 0 {
		return fmt.Errorf("%w: %s", ErrSupportNotFound, message)
	}

	return nil
}

// SupportAgents lists the people a support conversation can be assigned to.
//
// Derived from whoever actually appears on a ticket rather than from a role
// check, because the support designation does not exist in the database yet.
// That means the list fills in as tickets are worked instead of needing a
// designation to be seeded first, and an agent with no tickets yet simply does
// not appear, which is correct for a header that names the ticket's owner.
func (support_repo *PostgresSupportRepo) SupportAgents(
	ctx context.Context,
) ([]entities.SupportAgent, error) {
	rows, err := support_repo.db.QueryContext(
		ctx,
		`select e.id,
			trim(e.first_name || ' ' || coalesce(e.middle_name, '') || ' ' || e.last_name) as name,
			d.name as role,
			(
				select max(m.created_at) from ticket_messages m
				where m.sender_type = 'AGENT' and m.sender_id = e.id
			) as last_seen
		from employees e
		join designations d on d.id = e.designation
		where exists (
			select 1 from support_tickets t
			where t.assigned_to = e.id
		) or exists (
			select 1 from ticket_messages m
			where m.sender_type = 'AGENT' and m.sender_id = e.id
		)
		order by name`,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	agents := make([]entities.SupportAgent, 0)
	cutoff := time.Now().UTC().Add(-15 * time.Minute)

	for rows.Next() {
		var agent entities.SupportAgent
		var lastSeen sql.NullTime

		scanErr := rows.Scan(&agent.ID, &agent.Name, &agent.Role, &lastSeen)

		if scanErr != nil {
			return nil, scanErr
		}

		// Presence is inferred rather than tracked: an agent counts as online
		// while their last message is recent enough to be the same session.
		agent.Online = lastSeen.Valid && lastSeen.Time.After(cutoff)

		agents = append(agents, agent)
	}

	return agents, rows.Err()
}

func (support_repo *PostgresSupportRepo) SLATargets(
	ctx context.Context,
) ([]entities.SLATarget, error) {
	rows, err := support_repo.db.QueryContext(
		ctx,
		`select id, label, note, metric, target_value, unit, severity, sort_order
		 from sla_targets
		 order by sort_order asc, label asc`,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	targets := make([]entities.SLATarget, 0)

	for rows.Next() {
		var target entities.SLATarget
		var note sql.NullString
		var severity sql.NullInt64

		scanErr := rows.Scan(
			&target.ID,
			&target.Label,
			&note,
			&target.Metric,
			&target.TargetValue,
			&target.Unit,
			&severity,
			&target.SortOrder,
		)

		if scanErr != nil {
			return nil, scanErr
		}

		target.Note = nullStringPtr(note)

		if severity.Valid {
			value := int(severity.Int64)
			target.Severity = &value
		}

		targets = append(targets, target)
	}

	return targets, rows.Err()
}

func (support_repo *PostgresSupportRepo) UptimeInRange(
	ctx context.Context,
	start time.Time,
	end time.Time,
) ([]entities.SLAUptimePoint, error) {
	rows, err := support_repo.db.QueryContext(
		ctx,
		`select label, availability, period_start
		 from sla_uptime
		 where period_start >= $1 and period_start < $2
		 order by period_start asc`,
		start,
		end,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	points := make([]entities.SLAUptimePoint, 0)

	for rows.Next() {
		var point entities.SLAUptimePoint
		var periodStart time.Time

		scanErr := rows.Scan(&point.Label, &point.Value, &periodStart)

		if scanErr != nil {
			return nil, scanErr
		}

		point.PeriodStart = periodStart.Format("2006-01-02")

		points = append(points, point)
	}

	return points, rows.Err()
}

func (support_repo *PostgresSupportRepo) UpsertUptime(
	ctx context.Context,
	point entities.SLAUptimePoint,
	goal float64,
) error {
	_, err := support_repo.db.ExecContext(
		ctx,
		`insert into sla_uptime (label, period_start, availability, goal)
		 values ($1,$2,$3,$4)
		 on conflict (label, period_start) do update
		 set availability = excluded.availability, goal = excluded.goal`,
		point.Label,
		point.PeriodStart,
		point.Value,
		goal,
	)

	return err
}
