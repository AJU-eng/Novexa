-- Reverses 000001_create_support_tables.up.sql.
--
-- support_ticket_sequence is dropped rather than emptied, because the counter
-- is deliberately seeded at 4488 to continue the numbering the support team was
-- already using. Restoring the tables would need that seed re-applied on top,
-- so the rollback goes all the way back to no support tables at all.

DROP INDEX IF EXISTS idx_sla_uptime_period;
DROP INDEX IF EXISTS idx_ticket_messages_ticket;
DROP INDEX IF EXISTS idx_support_tickets_created_at;
DROP INDEX IF EXISTS idx_support_tickets_status;
DROP INDEX IF EXISTS idx_support_tickets_assigned_to;
DROP INDEX IF EXISTS idx_support_tickets_client;

DROP TRIGGER IF EXISTS trg_sla_uptime_updated_at ON sla_uptime;
DROP TRIGGER IF EXISTS trg_sla_targets_updated_at ON sla_targets;
DROP TRIGGER IF EXISTS trg_support_tickets_updated_at ON support_tickets;

DROP FUNCTION IF EXISTS touch_support_updated_at();

DROP TABLE IF EXISTS support_ticket_sequence;
DROP TABLE IF EXISTS sla_uptime;
DROP TABLE IF EXISTS sla_targets;

-- ticket_messages goes first: it references support_tickets.
DROP TABLE IF EXISTS ticket_messages;
DROP TABLE IF EXISTS support_tickets;
