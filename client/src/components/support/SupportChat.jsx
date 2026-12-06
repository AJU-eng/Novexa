import { useEffect, useRef, useState } from "react";
import {
    Check,
    CheckCheck,
    Headset,
    Inbox,
    Paperclip,
    Search,
    Send,
    Smile,
    UserCheck,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { initials } from "../project/projectUtils";
import {
    claimSupportTicket,
    markSupportThreadRead,
    sendSupportMessage,
    setSupportTicketStatus,
} from "../../redux/slices/support/supportThunk";

// Read from the server, which decides per viewer which side is which. An agent's
// own replies are the ones drawn on the right, so the polarity here is the
// opposite of the client portal's view of the same conversation.
const statusStyles = {
    OPEN: "bg-blue-50 text-blue-700",
    PENDING_CLIENT: "bg-amber-50 text-amber-700",
    RESOLVED: "bg-emerald-50 text-emerald-700",
};

const agentStatusLabels = {
    OPEN: "Open",
    PENDING_CLIENT: "Awaiting client",
    RESOLVED: "Resolved",
};

const clientStatusLabels = {
    OPEN: "Open",
    PENDING_CLIENT: "Awaiting your reply",
    RESOLVED: "Resolved",
};

const severityStyles = {
    1: "bg-red-50 text-red-700",
    2: "bg-amber-50 text-amber-700",
    3: "bg-slate-100 text-slate-600",
    4: "bg-slate-100 text-slate-500",
};

export default function SupportChat() {
    const dispatch = useDispatch();

    const conversations = useSelector((state) => state.support.conversations);
    const agents = useSelector((state) => state.support.agents);
    const sending = useSelector((state) => state.support.sending);
    const employeeId = useSelector((state) => state.auth.user.data?.Id || state.auth.user?.Id || "");

    const userRole = useSelector(
        (state) => state.auth.user?.data?.Role || state.auth.user?.Role || "",
    );
    const isClient = userRole.toLowerCase() === "client";
    const statusLabels = isClient ? clientStatusLabels : agentStatusLabels;

    const [activeId, setActiveId] = useState("");
    const [query, setQuery] = useState("");
    const [draft, setDraft] = useState("");

    // Held so a reply appears the instant it is sent, before the request comes
    // back and the slice appends the real row with its id.
    const [pending, setPending] = useState([]);

    const threadEnd = useRef(null);

    const agentById = new Map(agents.map((agent) => [agent.id, agent]));

    const visible = conversations.filter((conversation) => {
        if (!query.trim()) return true;

        const needle = query.trim().toLowerCase();

        return (
            conversation.subject?.toLowerCase().includes(needle) ||
            conversation.ticket_no?.toLowerCase().includes(needle) ||
            conversation.client_name?.toLowerCase().includes(needle) ||
            conversation.preview?.toLowerCase().includes(needle)
        );
    });

    // Falls back to the first match so a search that filters the open ticket
    // out of the list still shows something rather than an empty pane.
    const active =
        conversations.find((item) => item.id === activeId) || visible[0];

    const stored = active ? active.messages || [] : [];
    const messages = [...stored, ...(pending[active?.id] || [])];

    const agent = active ? agentById.get(active.agent_id) : null;
    const isMine = active?.agent_id && active.agent_id === employeeId;

    useEffect(() => {
        if (!threadEnd.current) return;

        threadEnd.current.scrollIntoView({ block: "end" });
    }, [messages.length, active?.id]);

    // Opening a conversation is what marks it read, so the badge clears on the
    // same interaction that shows the thread.
    useEffect(() => {
        if (!active?.id) return;
        if (!active.unread) return;

        dispatch(markSupportThreadRead(active.id));
    }, [dispatch, active?.id, active?.unread]);

    const handleSend = async () => {
        const body = draft.trim();

        if (!body || !active) return;

        setPending((current) => ({
            ...current,
            [active.id]: [
                ...(current[active.id] || []),
                {
                    id: `pending-${Date.now()}`,
                    ticket_id: active.id,
                    body,
                    from: "agent",
                    mine: true,
                    read: false,
                    day: "",
                    pending: true,
                },
            ],
        }));

        setDraft("");

        try {
            await dispatch(sendSupportMessage({ ticketId: active.id, message: body }))
                .unwrap();

            setPending((current) => {
                const next = { ...current };
                delete next[active.id];

                return next;
            });
        } catch {
            // The optimistic bubble is withdrawn so the agent can retype, and
            // the text is handed back rather than lost.
            setPending((current) => {
                const next = { ...current };
                delete next[active.id];

                return next;
            });

            setDraft(body);

            toast.error("That reply did not send.");
        }
    };

    const handleStatus = async (status) => {
        if (!active) return;

        try {
            await dispatch(
                setSupportTicketStatus({ ticketId: active.id, status }),
            ).unwrap();

            toast.success(
                status === "RESOLVED"
                    ? "Ticket resolved."
                    : "Ticket moved to awaiting client.",
            );
        } catch {
            toast.error("Could not update that ticket.");
        }
    };

    const handleClaim = async () => {
        if (!active) return;

        try {
            await dispatch(
                claimSupportTicket({ ticketId: active.id, agentId: employeeId }),
            ).unwrap();

            toast.success("Ticket claimed.");
        } catch {
            toast.error("Could not claim that ticket.");
        }
    };

    return (
        <div className="grid h-[calc(100vh-15rem)] min-h-[560px] grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
            <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-4">
                    <h2 className="text-sm font-bold text-slate-950">
                        Conversations
                    </h2>

                    <div className="relative mt-3">
                        <Search
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search tickets or clients"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                        />
                    </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                    {visible.length === 0 ? (
                        <div className="flex flex-col items-center px-4 py-10 text-center">
                            <Inbox size={26} className="text-slate-300" />

                            <p className="mt-2 text-sm font-medium text-slate-700">
                                No conversations
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {query
                                    ? "Nothing matched that search."
                                    : "No tickets have come in yet."}
                            </p>
                        </div>
                    ) : (
                        visible.map((conversation) => {
                            const isActive = conversation.id === active?.id;

                            return (
                                <button
                                    key={conversation.id}
                                    type="button"
                                    onClick={() => setActiveId(conversation.id)}
                                    className={`flex w-full gap-3 border-b border-slate-50 p-4 text-left transition last:border-b-0 ${
                                        isActive
                                            ? "bg-blue-50"
                                            : "hover:bg-slate-50"
                                    }`}
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
                                        {initials(conversation.client_name)}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                {conversation.subject}
                                            </p>

                                            <span className="shrink-0 text-[10px] text-slate-400">
                                                {conversation.last_message_at}
                                            </span>
                                        </div>

                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                            {conversation.ticket_no} •{" "}
                                            {conversation.client_name}
                                        </p>

                                        <p className="mt-1 truncate text-xs text-slate-500">
                                            {conversation.preview}
                                        </p>

                                        <div className="mt-2 flex items-center gap-2">
                                            <span
                                                className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                                    statusStyles[
                                                        conversation.status
                                                    ] || statusStyles.OPEN
                                                }`}
                                            >
                                                {statusLabels[
                                                    conversation.status
                                                ] || conversation.status}
                                            </span>

                                            <span
                                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                                    severityStyles[
                                                        conversation.severity
                                                    ] || severityStyles[3]
                                                }`}
                                            >
                                                S{conversation.severity}
                                            </span>

                                            {conversation.unread > 0 && (
                                                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-semibold text-white">
                                                    {conversation.unread}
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

            <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {!active ? (
                    <div className="flex flex-1 flex-col items-center justify-center text-center">
                        <Headset size={30} className="text-slate-300" />

                        <p className="mt-3 text-sm font-medium text-slate-700">
                            No conversation selected
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Pick a ticket to see the conversation.
                        </p>
                    </div>
                ) : (
                    <>
                        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="relative shrink-0">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                                        {initials(active.client_name)}
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-900">
                                        {active.client_name}
                                    </p>

                                    <p className="truncate text-[11px] text-slate-500">
                                        {active.ticket_no} •{" "}
                                        {agent
                                            ? `${agent.name}${
                                                  agent.online
                                                      ? " (online)"
                                                      : ""
                                              }`
                                            : "Unassigned"}
                                    </p>
                                </div>
                            </div>

                            {/* Agent-only controls: hidden for clients */}
                            {!isClient && (
                                <div className="flex shrink-0 items-center gap-2">
                                    {!isMine && (
                                        <button
                                            type="button"
                                            onClick={handleClaim}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                                        >
                                            <UserCheck size={13} />
                                            Claim
                                        </button>
                                    )}

                                    {active.status !== "RESOLVED" ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleStatus("PENDING_CLIENT")
                                                }
                                                className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-100"
                                            >
                                                Awaiting client
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleStatus("RESOLVED")
                                                }
                                                className="rounded-lg bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-800"
                                            >
                                                Resolve
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleStatus("OPEN")
                                            }
                                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                                        >
                                            Reopen
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Client sees a read-only status badge instead */}
                            {isClient && (
                                <span
                                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                                        statusStyles[active.status] || statusStyles.OPEN
                                    }`}
                                >
                                    {statusLabels[active.status] || active.status}
                                </span>
                            )}
                        </header>

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
                            {messages.length === 0 ? (
                                <p className="py-10 text-center text-sm text-slate-500">
                                    No messages yet. Say hello below.
                                </p>
                            ) : (
                                messages.map((message, index) => {
                                    const mine = message.mine === true;
                                    const previous = messages[index - 1];
                                    const newDay =
                                        (message.day || "") !==
                                        (previous?.day || "");

                                    return (
                                        <div
                                            key={
                                                message.id ||
                                                `${index}-${message.body}`
                                            }
                                        >
                                            {newDay && message.day && (
                                                <div className="my-4 flex items-center gap-3">
                                                    <span className="h-px flex-1 bg-slate-200" />

                                                    <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                                                        {message.day}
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
                                                            ? "rounded-br-sm bg-blue-700 text-white"
                                                            : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                                                    } ${
                                                        message.pending
                                                            ? "opacity-60"
                                                            : ""
                                                    }`}
                                                >
                                                    <p className="text-sm leading-6">
                                                        {message.body || message.message}
                                                    </p>

                                                    <p
                                                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                                            mine
                                                                ? "text-blue-200"
                                                                : "text-slate-400"
                                                        }`}
                                                    >
                                                        {message.sent_at ||
                                                            message.created_at ||
                                                            ""}

                                                        {mine &&
                                                            (message.read ? (
                                                                <CheckCheck
                                                                    size={12}
                                                                />
                                                            ) : (
                                                                <Check size={12} />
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

                        <div className="border-t border-slate-100 p-4">
                            {active.status === "RESOLVED" ? (
                                <p className="py-2 text-center text-xs text-slate-500">
                                    This ticket is resolved. Reopen it to reply.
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
                                                <Paperclip size={16} />
                                            </button>

                                            <textarea
                                                rows={1}
                                                value={draft}
                                                onChange={(event) =>
                                                    setDraft(event.target.value)
                                                }
                                                onKeyDown={(event) => {
                                                    if (
                                                        event.key ===
                                                            "Enter" &&
                                                        !event.shiftKey
                                                    ) {
                                                        event.preventDefault();
                                                        handleSend();
                                                    }
                                                }}
                                                placeholder="Write a message"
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
                                                !draft.trim() || sending
                                            }
                                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Send size={16} />
                                        </button>
                                    </div>

                                    <p className="mt-2 text-[10px] text-slate-400">
                                        Enter to send, Shift + Enter for a new
                                        line.
                                    </p>
                                </>
                            )}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}
