// Ticket management page for the Support role.
// Shows all tickets in a filterable table with status updates, assignment, and
// a create ticket modal.

import { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    ArrowUpDown,
    ChevronDown,
    Clock,
    Filter,
    Headset,
    Inbox,
    Plus,
    Search,
    Ticket,
    UserCheck,
    X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
    claimSupportTicket,
    createSupportTicket,
    getSupportChat,
    setSupportTicketStatus,
} from "../redux/slices/support/supportThunk";

// ─── Lookup tables ───────────────────────────────────────────────────────────

const statusStyles = {
    OPEN: "bg-blue-50 text-blue-700 border-blue-200",
    PENDING_CLIENT: "bg-amber-50 text-amber-700 border-amber-200",
    RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const statusLabels = {
    OPEN: "Open",
    PENDING_CLIENT: "Awaiting client",
    RESOLVED: "Resolved",
};

const severityLabels = { 1: "Critical", 2: "High", 3: "Normal", 4: "Low" };

const severityStyles = {
    1: "bg-red-50 text-red-700 border-red-200",
    2: "bg-amber-50 text-amber-700 border-amber-200",
    3: "bg-slate-50 text-slate-600 border-slate-200",
    4: "bg-slate-50 text-slate-500 border-slate-200",
};

const priorityOptions = [
    { value: "CRITICAL", label: "Critical" },
    { value: "HIGH", label: "High" },
    { value: "NORMAL", label: "Normal" },
    { value: "LOW", label: "Low" },
];

const initials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

// ─── Create Ticket Modal ─────────────────────────────────────────────────────

function CreateTicketModal({ open, onClose, clients = [] }) {
    const dispatch = useDispatch();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("NORMAL");
    const [selectedClientId, setSelectedClientId] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!open) {
            setTitle("");
            setDescription("");
            setPriority("NORMAL");
            setSelectedClientId("");
        }
    }, [open]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim()) return toast.error("Subject is required.");
        if (!selectedClientId) return toast.error("Please select a client.");

        setSubmitting(true);

        try {
            await dispatch(
                createSupportTicket({
                    title: title.trim(),
                    description: description.trim(),
                    priority,
                    client_id: selectedClientId,
                }),
            ).unwrap();

            toast.success("Ticket created successfully.");
            onClose();
            dispatch(getSupportChat());
        } catch (err) {
            toast.error(
                typeof err === "string" ? err : "Could not create the ticket.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                            <Ticket size={18} className="text-blue-600" />
                        </div>

                        <div>
                            <h2 className="text-[15px] font-semibold text-slate-900">
                                Create Support Ticket
                            </h2>
                            <p className="text-[11px] text-slate-500">
                                Open a ticket on behalf of a client
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
                    {/* Client */}
                    <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                            Client <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            {clients.length > 0 ? (
                                <>
                                    <select
                                        value={selectedClientId}
                                        onChange={(e) => setSelectedClientId(e.target.value)}
                                        required
                                        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 pr-10 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                    >
                                        <option value="">Select a client…</option>
                                        {clients.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                </>
                            ) : (
                                <input
                                    type="text"
                                    value={selectedClientId}
                                    onChange={(e) => setSelectedClientId(e.target.value)}
                                    placeholder="Enter client ID"
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                />
                            )}
                        </div>
                    </div>

                    {/* Subject */}
                    <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                            Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Brief description of the issue"
                            maxLength={200}
                            required
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                        />
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                            Priority
                        </label>
                        <div className="relative">
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 pr-10 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                            >
                                {priorityOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                            Description
                        </label>
                        <textarea
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe the issue in detail."
                            maxLength={5000}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                        <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50">Cancel</button>
                        <button type="submit" disabled={submitting || !title.trim()} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40">
                            {submitting ? "Creating…" : <><Plus size={15} /> Create Ticket</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function SupportTickets() {
    const dispatch = useDispatch();

    const conversations = useSelector((state) => state.support.conversations);
    const agents = useSelector((state) => state.support.agents);
    const loading = useSelector((state) => state.support.chatLoading);
    const error = useSelector((state) => state.support.error);
    const employeeId = useSelector(
        (state) => state.auth.user?.data?.Id || state.auth.user?.Id || "",
    );

    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [severityFilter, setSeverityFilter] = useState("ALL");
    const [sortBy, setSortBy] = useState("newest");
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        dispatch(getSupportChat());
    }, [dispatch]);

    // Build unique client list for the create modal
    const clients = useMemo(() => {
        const map = new Map();
        for (const c of conversations) {
            if (c.client_id && !map.has(c.client_id)) {
                map.set(c.client_id, { id: c.client_id, name: c.client_name || c.client_id });
            }
        }
        return Array.from(map.values());
    }, [conversations]);

    const agentById = useMemo(
        () => new Map(agents.map((a) => [a.id, a])),
        [agents],
    );

    // Filter + search + sort
    const filtered = useMemo(() => {
        let result = [...conversations];

        // Status filter
        if (statusFilter !== "ALL") {
            result = result.filter((c) => c.status === statusFilter);
        }

        // Severity filter
        if (severityFilter !== "ALL") {
            result = result.filter((c) => String(c.severity) === severityFilter);
        }

        // Search
        if (query.trim()) {
            const needle = query.trim().toLowerCase();
            result = result.filter(
                (c) =>
                    c.subject?.toLowerCase().includes(needle) ||
                    c.ticket_no?.toLowerCase().includes(needle) ||
                    c.client_name?.toLowerCase().includes(needle),
            );
        }

        // Sort
        if (sortBy === "oldest") {
            result.reverse();
        }

        return result;
    }, [conversations, query, statusFilter, severityFilter, sortBy]);

    const counts = useMemo(() => {
        const c = { all: conversations.length, open: 0, pending: 0, resolved: 0 };
        for (const t of conversations) {
            if (t.status === "OPEN") c.open++;
            else if (t.status === "PENDING_CLIENT") c.pending++;
            else if (t.status === "RESOLVED") c.resolved++;
        }
        return c;
    }, [conversations]);

    const handleStatus = async (ticketId, status) => {
        try {
            await dispatch(setSupportTicketStatus({ ticketId, status })).unwrap();
            toast.success(status === "RESOLVED" ? "Ticket resolved." : "Status updated.");
        } catch {
            toast.error("Could not update the ticket.");
        }
    };

    const handleClaim = async (ticketId) => {
        try {
            await dispatch(claimSupportTicket({ ticketId, agentId: employeeId })).unwrap();
            toast.success("Ticket claimed.");
        } catch {
            toast.error("Could not claim the ticket.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Ticket size={22} />
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold text-slate-900">
                            Ticket Management
                        </h1>
                        <p className="text-sm text-slate-500">
                            View, assign, and manage all support tickets.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                        {counts.open} open
                    </span>
                    <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                        {counts.pending} pending
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        {counts.resolved} resolved
                    </span>

                    <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.98]"
                    >
                        <Plus size={16} />
                        New Ticket
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            {/* Filters bar */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                {/* Search */}
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search tickets, clients…"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                    />
                </div>

                {/* Status filter */}
                <div className="relative">
                    <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="appearance-none rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white"
                    >
                        <option value="ALL">All status</option>
                        <option value="OPEN">Open</option>
                        <option value="PENDING_CLIENT">Awaiting client</option>
                        <option value="RESOLVED">Resolved</option>
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>

                {/* Severity filter */}
                <div className="relative">
                    <select
                        value={severityFilter}
                        onChange={(e) => setSeverityFilter(e.target.value)}
                        className="appearance-none rounded-lg border border-slate-200 bg-slate-50 py-2 pl-3 pr-8 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white"
                    >
                        <option value="ALL">All severity</option>
                        <option value="1">S1 — Critical</option>
                        <option value="2">S2 — High</option>
                        <option value="3">S3 — Normal</option>
                        <option value="4">S4 — Low</option>
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>

                {/* Sort */}
                <button
                    type="button"
                    onClick={() => setSortBy((s) => (s === "newest" ? "oldest" : "newest"))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100"
                >
                    <ArrowUpDown size={14} />
                    {sortBy === "newest" ? "Newest" : "Oldest"}
                </button>
            </div>

            {/* Ticket table */}
            {loading && conversations.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-16 text-center shadow-sm">
                    <div className="mx-auto h-7 w-7 animate-spin rounded-full border-[3px] border-slate-200 border-t-slate-700" />
                    <p className="mt-3 text-sm text-slate-500">Loading tickets…</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-16 text-center shadow-sm">
                    <Inbox size={36} className="mx-auto text-slate-300" />
                    <h2 className="mt-4 text-[15px] font-semibold text-slate-900">
                        {conversations.length === 0 ? "No tickets yet" : "No matching tickets"}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                        {conversations.length === 0
                            ? "Create a ticket to get started."
                            : "Try adjusting your filters or search."}
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/60">
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Ticket</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Client</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Severity</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Assigned To</th>
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Last Update</th>
                                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-50">
                                {filtered.map((ticket) => {
                                    const agent = agentById.get(ticket.agent_id);
                                    const isMine = ticket.agent_id === employeeId;

                                    return (
                                        <tr
                                            key={ticket.id}
                                            className="transition hover:bg-slate-50/50"
                                        >
                                            {/* Ticket No */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <span className="text-xs font-semibold text-blue-700">
                                                    {ticket.ticket_no}
                                                </span>
                                                {ticket.unread > 0 && (
                                                    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-semibold text-white">
                                                        {ticket.unread}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Client */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                                                        {initials(ticket.client_name)}
                                                    </div>
                                                    <span className="text-sm text-slate-700">
                                                        {ticket.client_name}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Subject */}
                                            <td className="max-w-[220px] truncate px-5 py-4 text-sm text-slate-800">
                                                {ticket.subject}
                                            </td>

                                            {/* Status */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <span className={`rounded border px-2 py-1 text-[11px] font-medium ${statusStyles[ticket.status] || statusStyles.OPEN}`}>
                                                    {statusLabels[ticket.status] || ticket.status}
                                                </span>
                                            </td>

                                            {/* Severity */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <span className={`rounded border px-2 py-1 text-[11px] font-semibold ${severityStyles[ticket.severity] || severityStyles[3]}`}>
                                                    S{ticket.severity} — {severityLabels[ticket.severity] || "Normal"}
                                                </span>
                                            </td>

                                            {/* Assigned To */}
                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                                                {agent ? (
                                                    <span className={isMine ? "font-medium text-blue-700" : ""}>
                                                        {agent.name}
                                                        {isMine && " (You)"}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-400 italic">Unassigned</span>
                                                )}
                                            </td>

                                            {/* Last Update */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <div className="flex items-center gap-1 text-xs text-slate-500">
                                                    <Clock size={12} />
                                                    {ticket.last_message_at || "—"}
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="whitespace-nowrap px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {!isMine && ticket.status !== "RESOLVED" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleClaim(ticket.id)}
                                                            title="Claim"
                                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
                                                        >
                                                            <UserCheck size={12} />
                                                            Claim
                                                        </button>
                                                    )}

                                                    {ticket.status !== "RESOLVED" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStatus(ticket.id, "RESOLVED")}
                                                            className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-100"
                                                        >
                                                            Resolve
                                                        </button>
                                                    )}

                                                    {ticket.status === "RESOLVED" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStatus(ticket.id, "OPEN")}
                                                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
                                                        >
                                                            Reopen
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3">
                        <p className="text-xs text-slate-500">
                            Showing {filtered.length} of {conversations.length} ticket{conversations.length !== 1 ? "s" : ""}
                        </p>
                    </div>
                </div>
            )}

            <CreateTicketModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                clients={clients}
            />
        </div>
    );
}
