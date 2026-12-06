import { useEffect, useMemo, useRef, useState } from "react";
import {
    AlertCircle,
    ArrowLeft,
    Check,
    CheckCheck,
    ChevronDown,
    Headset,
    Inbox,
    MessageSquarePlus,
    Paperclip,
    Plus,
    Search,
    Send,
    Smile,
    Ticket,
    X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
    createSupportTicket,
    getSupportChat,
    markSupportThreadRead,
    sendSupportMessage,
} from "../redux/slices/support/supportThunk";

// ─── Lookup tables ───────────────────────────────────────────────────────────

const statusStyles = {
    OPEN: "bg-blue-50 text-blue-700 border-blue-200",
    PENDING_CLIENT: "bg-amber-50 text-amber-700 border-amber-200",
    RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const statusLabels = {
    OPEN: "Open",
    PENDING_CLIENT: "Awaiting you",
    RESOLVED: "Resolved",
};

const severityLabels = { 1: "Critical", 2: "High", 3: "Normal", 4: "Low" };

const priorityOptions = [
    { value: "CRITICAL", label: "Critical", severity: 1 },
    { value: "HIGH", label: "High", severity: 2 },
    { value: "NORMAL", label: "Normal", severity: 3 },
    { value: "LOW", label: "Low", severity: 4 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const initials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

// ─── New Ticket Modal ────────────────────────────────────────────────────────

function NewTicketModal({ open, onClose, onSubmit, submitting }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("NORMAL");

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!title.trim()) {
            toast.error("A subject is required.");
            return;
        }

        onSubmit({
            title: title.trim(),
            description: description.trim(),
            priority,
        });
    };

    // Reset on close
    useEffect(() => {
        if (!open) {
            setTitle("");
            setDescription("");
            setPriority("NORMAL");
        }
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                            <Ticket size={18} className="text-blue-600" />
                        </div>

                        <div>
                            <h2 className="text-[15px] font-semibold text-slate-900">
                                Raise a support ticket
                            </h2>

                            <p className="text-[11px] text-slate-500">
                                Our team will respond within the SLA window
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

                {/* Body */}
                <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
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
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                size={15}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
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
                            placeholder="Describe the issue in detail — steps to reproduce, what you expected, what happened instead."
                            maxLength={5000}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting || !title.trim()}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {submitting ? (
                                "Submitting…"
                            ) : (
                                <>
                                    <Plus size={15} />
                                    Create Ticket
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function ClientSupport() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const conversations = useSelector(
        (state) => state.support.conversations,
    );
    const agents = useSelector((state) => state.support.agents);
    const loading = useSelector((state) => state.support.chatLoading);
    const sending = useSelector((state) => state.support.sending);
    const error = useSelector((state) => state.support.error);

    const clientId = useSelector(
        (state) => state.auth.user?.data?.Id || state.auth.user?.Id || "",
    );

    const [activeId, setActiveId] = useState("");
    const [query, setQuery] = useState("");
    const [draft, setDraft] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [creating, setCreating] = useState(false);
    const [pending, setPending] = useState({});
    // On mobile, controls whether we're showing the list or the chat pane
    const [mobileView, setMobileView] = useState("list");

    const threadEnd = useRef(null);

    // ── Load on mount ────────────────────────────────────────────────────────

    useEffect(() => {
        dispatch(getSupportChat());
    }, [dispatch]);

    // ── Computed ─────────────────────────────────────────────────────────────

    const agentById = useMemo(
        () => new Map(agents.map((a) => [a.id, a])),
        [agents],
    );

    const visible = useMemo(
        () =>
            conversations.filter((c) => {
                if (!query.trim()) return true;

                const needle = query.trim().toLowerCase();

                return (
                    c.subject?.toLowerCase().includes(needle) ||
                    c.ticket_no?.toLowerCase().includes(needle) ||
                    c.preview?.toLowerCase().includes(needle)
                );
            }),
        [conversations, query],
    );

    const active =
        conversations.find((c) => c.id === activeId) || visible[0] || null;

    const stored = active?.messages || [];
    const messages = [...stored, ...(pending[active?.id] || [])];
    const agent = active ? agentById.get(active.agent_id) : null;

    const unread = conversations.reduce(
        (sum, c) => sum + (c.unread || 0),
        0,
    );

    // ── Scroll to bottom on new messages ─────────────────────────────────────

    useEffect(() => {
        if (!threadEnd.current) return;

        threadEnd.current.scrollIntoView({ block: "end" });
    }, [messages.length, active?.id]);

    // ── Mark read on open ────────────────────────────────────────────────────

    useEffect(() => {
        if (!active?.id || !active.unread) return;

        dispatch(markSupportThreadRead(active.id));
    }, [dispatch, active?.id, active?.unread]);

    // ── Handlers ─────────────────────────────────────────────────────────────

    const handleSend = async () => {
        const body = draft.trim();

        if (!body || !active) return;

        setPending((cur) => ({
            ...cur,
            [active.id]: [
                ...(cur[active.id] || []),
                {
                    id: `pending-${Date.now()}`,
                    ticket_id: active.id,
                    message: body,
                    body,
                    sender_type: "CLIENT",
                    mine: true,
                    read: false,
                    day: "",
                    pending: true,
                },
            ],
        }));

        setDraft("");

        try {
            await dispatch(
                sendSupportMessage({ ticketId: active.id, message: body }),
            ).unwrap();

            setPending((cur) => {
                const next = { ...cur };
                delete next[active.id];

                return next;
            });
        } catch {
            setPending((cur) => {
                const next = { ...cur };
                delete next[active.id];

                return next;
            });

            setDraft(body);
            toast.error("Message could not be sent.");
        }
    };

    const handleCreateTicket = async (payload) => {
        setCreating(true);

        try {
            await dispatch(
                createSupportTicket({
                    ...payload,
                    client_id: clientId,
                }),
            ).unwrap();

            toast.success("Ticket created — we'll get back to you shortly.");
            setModalOpen(false);

            // Refresh the queue so the new ticket appears
            dispatch(getSupportChat());
        } catch (err) {
            toast.error(
                typeof err === "string"
                    ? err
                    : "Could not create the ticket.",
            );
        } finally {
            setCreating(false);
        }
    };

    const selectConversation = (id) => {
        setActiveId(id);
        setMobileView("chat");
    };

    // ── Render ───────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-slate-50">
            {/* ── Top bar ───────────────────────────────────────────── */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-lg">
                <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate("/clientDashboard")}
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <ArrowLeft size={18} />
                        </button>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">
                            <Headset size={19} />
                        </div>

                        <div>
                            <h1 className="text-[15px] font-semibold tracking-tight text-slate-950">
                                Support Centre
                            </h1>

                            <p className="text-[11px] text-slate-500">
                                {unread > 0
                                    ? `${unread} unread message${unread !== 1 ? "s" : ""}`
                                    : "Your support conversations"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-[13px] font-medium text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
                    >
                        <MessageSquarePlus size={15} />
                        <span className="hidden sm:inline">Raise Ticket</span>
                        <span className="sm:hidden">New</span>
                    </button>
                </div>
            </header>

            {/* ── Body ──────────────────────────────────────────────── */}
            <div className="mx-auto max-w-[1500px] px-3 py-4 sm:px-6">
                {error && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                {loading && conversations.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-16 text-center shadow-sm">
                        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-slate-700" />

                        <p className="mt-4 text-sm text-slate-500">
                            Loading your tickets…
                        </p>
                    </div>
                ) : conversations.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-16 text-center shadow-sm">
                        <Ticket
                            size={40}
                            className="mx-auto text-slate-300"
                        />

                        <h2 className="mt-4 text-[15px] font-semibold text-slate-900">
                            No support tickets yet
                        </h2>

                        <p className="mt-1.5 text-sm text-slate-500">
                            Need help? Raise a ticket and our team will be in
                            touch.
                        </p>

                        <button
                            type="button"
                            onClick={() => setModalOpen(true)}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
                        >
                            <Plus size={15} />
                            Raise your first ticket
                        </button>
                    </div>
                ) : (
                    <div className="grid h-[calc(100vh-8rem)] min-h-[560px] grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
                        {/* ── Ticket list ────────────────────────────── */}
                        <section
                            className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${
                                mobileView === "chat"
                                    ? "hidden lg:flex"
                                    : "flex"
                            }`}
                        >
                            <div className="border-b border-slate-100 p-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-bold text-slate-950">
                                        My Tickets
                                    </h2>

                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                        {conversations.length}
                                    </span>
                                </div>

                                <div className="relative mt-3">
                                    <Search
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        value={query}
                                        onChange={(e) =>
                                            setQuery(e.target.value)
                                        }
                                        placeholder="Search tickets…"
                                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <div className="min-h-0 flex-1 overflow-y-auto">
                                {visible.length === 0 ? (
                                    <div className="flex flex-col items-center px-4 py-10 text-center">
                                        <Inbox
                                            size={26}
                                            className="text-slate-300"
                                        />

                                        <p className="mt-2 text-sm font-medium text-slate-700">
                                            No matches
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Try a different search term.
                                        </p>
                                    </div>
                                ) : (
                                    visible.map((convo) => {
                                        const isActive =
                                            convo.id === active?.id;

                                        return (
                                            <button
                                                key={convo.id}
                                                type="button"
                                                onClick={() =>
                                                    selectConversation(
                                                        convo.id,
                                                    )
                                                }
                                                className={`flex w-full gap-3 border-b border-slate-50 p-4 text-left transition last:border-b-0 ${
                                                    isActive
                                                        ? "bg-blue-50/80"
                                                        : "hover:bg-slate-50"
                                                }`}
                                            >
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
                                                    {initials(
                                                        convo.client_name,
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="truncate text-sm font-semibold text-slate-900">
                                                            {convo.subject}
                                                        </p>

                                                        <span className="shrink-0 text-[10px] text-slate-400">
                                                            {
                                                                convo.last_message_at
                                                            }
                                                        </span>
                                                    </div>

                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        {convo.ticket_no}
                                                    </p>

                                                    <p className="mt-1 truncate text-xs text-slate-500">
                                                        {convo.preview}
                                                    </p>

                                                    <div className="mt-2 flex items-center gap-2">
                                                        <span
                                                            className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                                                                statusStyles[
                                                                    convo.status
                                                                ] ||
                                                                statusStyles.OPEN
                                                            }`}
                                                        >
                                                            {statusLabels[
                                                                convo.status
                                                            ] || convo.status}
                                                        </span>

                                                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                                                            {severityLabels[
                                                                convo.severity
                                                            ] || "Normal"}
                                                        </span>

                                                        {convo.unread >
                                                            0 && (
                                                            <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-semibold text-white">
                                                                {convo.unread}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </section>

                        {/* ── Chat pane ──────────────────────────────── */}
                        <section
                            className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${
                                mobileView === "list"
                                    ? "hidden lg:flex"
                                    : "flex"
                            }`}
                        >
                            {!active ? (
                                <div className="flex flex-1 flex-col items-center justify-center text-center">
                                    <Headset
                                        size={30}
                                        className="text-slate-300"
                                    />

                                    <p className="mt-3 text-sm font-medium text-slate-700">
                                        Select a ticket
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Pick a conversation from the list.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Chat header */}
                                    <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
                                        <div className="flex min-w-0 items-center gap-3">
                                            {/* Mobile back button */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setMobileView("list")
                                                }
                                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 lg:hidden"
                                            >
                                                <ArrowLeft size={16} />
                                            </button>

                                            <div className="relative shrink-0">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                                                    {initials(
                                                        active.client_name,
                                                    )}
                                                </div>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900">
                                                    {active.subject}
                                                </p>

                                                <p className="truncate text-[11px] text-slate-500">
                                                    {active.ticket_no} •{" "}
                                                    {agent
                                                        ? `${agent.name}${agent.online ? " (online)" : ""}`
                                                        : "Waiting for agent"}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded border px-2 py-1 text-[10px] font-medium ${
                                                statusStyles[active.status] ||
                                                statusStyles.OPEN
                                            }`}
                                        >
                                            {statusLabels[active.status] ||
                                                active.status}
                                        </span>
                                    </header>

                                    {/* Messages */}
                                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
                                        {messages.length === 0 ? (
                                            <p className="py-10 text-center text-sm text-slate-500">
                                                No messages yet. Start the
                                                conversation below.
                                            </p>
                                        ) : (
                                            messages.map((msg, idx) => {
                                                const mine =
                                                    msg.mine === true;
                                                const prev =
                                                    messages[idx - 1];
                                                const newDay =
                                                    (msg.day || "") !==
                                                    (prev?.day || "");

                                                return (
                                                    <div
                                                        key={
                                                            msg.id ||
                                                            `${idx}-${msg.body || msg.message}`
                                                        }
                                                    >
                                                        {newDay &&
                                                            msg.day && (
                                                                <div className="my-4 flex items-center gap-3">
                                                                    <span className="h-px flex-1 bg-slate-200" />

                                                                    <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                                                                        {
                                                                            msg.day
                                                                        }
                                                                    </span>

                                                                    <span className="h-px flex-1 bg-slate-200" />
                                                                </div>
                                                            )}

                                                        <div
                                                            className={`flex ${
                                                                mine
                                                                    ? "justify-end"
                                                                    : "justify-start"
                                                            }`}
                                                        >
                                                            <div
                                                                className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                                                                    mine
                                                                        ? "rounded-br-sm bg-slate-900 text-white"
                                                                        : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                                                                } ${
                                                                    msg.pending
                                                                        ? "opacity-60"
                                                                        : ""
                                                                }`}
                                                            >
                                                                <p className="text-sm leading-6">
                                                                    {msg.body ||
                                                                        msg.message}
                                                                </p>

                                                                <p
                                                                    className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                                                        mine
                                                                            ? "text-slate-400"
                                                                            : "text-slate-400"
                                                                    }`}
                                                                >
                                                                    {msg.sent_at ||
                                                                        msg.created_at ||
                                                                        ""}

                                                                    {mine &&
                                                                        (msg.read ? (
                                                                            <CheckCheck
                                                                                size={
                                                                                    12
                                                                                }
                                                                            />
                                                                        ) : (
                                                                            <Check
                                                                                size={
                                                                                    12
                                                                                }
                                                                            />
                                                                        ))}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}

                                        <div ref={threadEnd} />
                                    </div>

                                    {/* Composer */}
                                    <div className="border-t border-slate-100 p-4">
                                        {active.status === "RESOLVED" ? (
                                            <p className="py-2 text-center text-xs text-slate-500">
                                                This ticket has been resolved.
                                                If you need further help, raise
                                                a new ticket.
                                            </p>
                                        ) : (
                                            <>
                                                <div className="flex items-end gap-2">
                                                    <div className="flex flex-1 items-end gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-blue-500 focus-within:bg-white">
                                                        <button
                                                            type="button"
                                                            aria-label="Attach a file"
                                                            className="mb-0.5 shrink-0 text-slate-400 transition hover:text-slate-600"
                                                        >
                                                            <Paperclip
                                                                size={16}
                                                            />
                                                        </button>

                                                        <textarea
                                                            rows={1}
                                                            value={draft}
                                                            onChange={(e) =>
                                                                setDraft(
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            onKeyDown={(e) => {
                                                                if (
                                                                    e.key ===
                                                                        "Enter" &&
                                                                    !e.shiftKey
                                                                ) {
                                                                    e.preventDefault();
                                                                    handleSend();
                                                                }
                                                            }}
                                                            placeholder="Write a message…"
                                                            className="max-h-28 min-h-[24px] w-full resize-none bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                                                        />

                                                        <button
                                                            type="button"
                                                            aria-label="Add an emoji"
                                                            className="mb-0.5 shrink-0 text-slate-400 transition hover:text-slate-600"
                                                        >
                                                            <Smile size={16} />
                                                        </button>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={handleSend}
                                                        disabled={
                                                            !draft.trim() ||
                                                            sending
                                                        }
                                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Send size={16} />
                                                    </button>
                                                </div>

                                                <p className="mt-2 text-[10px] text-slate-400">
                                                    Enter to send, Shift +
                                                    Enter for a new line.
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </>
                            )}
                        </section>
                    </div>
                )}
            </div>

            {/* ── New Ticket Modal ──────────────────────────────────── */}
            <NewTicketModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleCreateTicket}
                submitting={creating}
            />
        </div>
    );
}
