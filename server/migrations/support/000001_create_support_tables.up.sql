-- Support desk: tickets raised by clients, the message thread on each ticket,
-- and the service level commitments the support team is measured against.
--
-- Everything here is read through the support section of the app, where a
-- support agent works a queue of conversations and watches SLA performance, so
-- the tables are shaped around a ticket being a live conversation with
-- deadlines attached to it rather than a static record.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- One row per support conversation.
--
-- The SLA deadlines are stored as absolute timestamps (due_at,
-- resolve_due_at) rather than being derived on read. A commitment is measured
-- against the clock as it stood when the ticket arrived, so if a target is
-- changed later the tickets already in flight keep the deadline they were
-- actually promised.
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Human readable reference shown in the chat list, e.g. TKT-4489.
    ticket_no VARCHAR(20) NOT NULL UNIQUE,

    -- clients.id and employees.id are both VARCHAR(50), not UUID, so these
    -- columns match them rather than the gen_random_uuid() ids the original
    -- draft entity assumed.
    client_id VARCHAR(50) NOT NULL,
    assigned_to VARCHAR(50),
    created_by VARCHAR(50),

    title VARCHAR(200) NOT NULL,
    description TEXT,

    -- LOW / NORMAL / HIGH / CRITICAL. Drives nothing on its own; severity is
    -- what the SLA targets key off, because that is the agreed measure.
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',

    -- 1 (most urgent) to 4. 1 = Severity 1 incident, and so on.
    severity SMALLINT NOT NULL DEFAULT 3,

    -- OPEN / PENDING_CLIENT / RESOLVED.
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',

    -- Set when the support agent first answers. Difference from created_at is
    -- the first response time the SLA is graded on.
    first_response_at TIMESTAMP,

    -- Set when the ticket is closed. Difference from created_at is the
    -- resolution time.
    resolved_at TIMESTAMP,

    -- The promised deadlines, frozen at creation time.
    due_at TIMESTAMP,
    resolve_due_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_support_tickets_client
        FOREIGN KEY (client_id)
        REFERENCES clients(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_support_tickets_assigned_to
        FOREIGN KEY (assigned_to)
        REFERENCES employees(id)
        ON DELETE SET NULL,

    CONSTRAINT fk_support_tickets_created_by
        FOREIGN KEY (created_by)
        REFERENCES employees(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_support_tickets_severity
        CHECK (severity BETWEEN 1 AND 4),

    CONSTRAINT chk_support_tickets_status
        CHECK (status IN ('OPEN', 'PENDING_CLIENT', 'RESOLVED')),

    CONSTRAINT chk_support_tickets_priority
        CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'CRITICAL')),

    -- A resolved ticket has to say when it was resolved, and an open one must
    -- not, otherwise the resolution metrics read from this column are wrong.
    CONSTRAINT chk_support_tickets_resolution
        CHECK (
            (status = 'RESOLVED' AND resolved_at IS NOT NULL)
            OR (status <> 'RESOLVED' AND resolved_at IS NULL)
        )
);

-- The conversation itself.
--
-- sender_type is AGENT or CLIENT, and sender_id points at whichever side spoke
-- (an employees.id or a clients.id). It is kept as a loose reference rather
-- than two nullable foreign keys because the two sides live in different
-- tables and a single column with a discriminator is easier to read than a
-- pair of columns that are mutually exclusive.
CREATE TABLE IF NOT EXISTS ticket_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL,

    sender_type VARCHAR(20) NOT NULL,
    sender_id VARCHAR(50),
    message TEXT NOT NULL,

    -- Left NULL until the other side opens the thread. The chat list counts
    -- these to badge a conversation as unread.
    read_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_ticket_messages_ticket
        FOREIGN KEY (ticket_id)
        REFERENCES support_tickets(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_ticket_messages_sender_type
        CHECK (sender_type IN ('AGENT', 'CLIENT'))
);

-- The commitments themselves, one row per agreed service level.
--
-- target_value and unit are kept apart so the monitoring screen can compare a
-- measured number against a target without having to parse a display string,
-- and so a target can be retuned by editing a row rather than a code change.
CREATE TABLE IF NOT EXISTS sla_targets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    label VARCHAR(100) NOT NULL,
    note VARCHAR(200),

    -- FIRST_RESPONSE / RESOLUTION / RESOLUTION_24H / AVAILABILITY /
    -- MAINTENANCE_NOTICE. The monitoring screen switches on this to pick which
    -- measurement to compare against target_value.
    metric VARCHAR(40) NOT NULL,

    target_value NUMERIC(12,2) NOT NULL,
    unit VARCHAR(20) NOT NULL,

    -- When set, the target only applies to that severity. When NULL it is a
    -- blanket commitment measured across every ticket.
    severity SMALLINT,

    sort_order INT NOT NULL DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_sla_targets_unit
        CHECK (unit IN ('MINUTES', 'HOURS', 'PERCENT', 'DAYS')),

    CONSTRAINT chk_sla_targets_severity
        CHECK (severity IS NULL OR severity BETWEEN 1 AND 4)
);

-- Measured availability, one row per period.
--
-- This is fed by monitoring rather than derived from tickets, because platform
-- downtime is invisible in a support queue: a customer whose instance was down
-- never necessarily opened a ticket.
CREATE TABLE IF NOT EXISTS sla_uptime (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    label VARCHAR(20) NOT NULL,
    period_start DATE NOT NULL,

    -- Percentage, e.g. 99.940 for 99.94%.
    availability NUMERIC(6,3) NOT NULL,
    goal NUMERIC(6,3) NOT NULL DEFAULT 99.500,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Lets a re-measured period replace its earlier reading instead of
    -- stacking a second bar for the same week on the chart.
    CONSTRAINT uq_sla_uptime_period UNIQUE (label, period_start),

    CONSTRAINT chk_sla_uptime_availability
        CHECK (availability >= 0 AND availability <= 100),

    CONSTRAINT chk_sla_uptime_goal
        CHECK (goal >= 0 AND goal <= 100)
);

-- A ticket number has to be handed out without two requests picking the same
-- one, so the counter is a table the insert locks rather than a MAX() read.
CREATE TABLE IF NOT EXISTS support_ticket_sequence (
    id SMALLINT PRIMARY KEY DEFAULT 1,
    last_value INT NOT NULL DEFAULT 4488,
    CONSTRAINT chk_support_ticket_sequence_singleton
        CHECK (id = 1)
);

INSERT INTO support_ticket_sequence (id, last_value)
VALUES (1, 4488)
ON CONFLICT (id) DO NOTHING;

-- Keeps updated_at honest without every query having to remember it. Mirrors
-- the trigger used by the leave table.
CREATE OR REPLACE FUNCTION touch_support_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_support_tickets_updated_at ON support_tickets;

CREATE TRIGGER trg_support_tickets_updated_at
BEFORE UPDATE ON support_tickets
FOR EACH ROW
EXECUTE FUNCTION touch_support_updated_at();

DROP TRIGGER IF EXISTS trg_sla_targets_updated_at ON sla_targets;

CREATE TRIGGER trg_sla_targets_updated_at
BEFORE UPDATE ON sla_targets
FOR EACH ROW
EXECUTE FUNCTION touch_support_updated_at();

DROP TRIGGER IF EXISTS trg_sla_uptime_updated_at ON sla_uptime;

CREATE TRIGGER trg_sla_uptime_updated_at
BEFORE UPDATE ON sla_uptime
FOR EACH ROW
EXECUTE FUNCTION touch_support_updated_at();

-- The chat list is always "this ticket, most recently touched", and the
-- unread count joins messages on the ticket.
CREATE INDEX IF NOT EXISTS idx_support_tickets_client
    ON support_tickets (client_id);

CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned_to
    ON support_tickets (assigned_to);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status
    ON support_tickets (status);

-- The SLA screen aggregates a period of tickets by created_at.
CREATE INDEX IF NOT EXISTS idx_support_tickets_created_at
    ON support_tickets (created_at);

-- Thread reads are always "every message on this ticket, oldest first".
CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket
    ON ticket_messages (ticket_id, created_at);

-- The availability chart filters by period.
CREATE INDEX IF NOT EXISTS idx_sla_uptime_period
    ON sla_uptime (period_start);
