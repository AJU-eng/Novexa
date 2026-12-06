import { useEffect, useState } from "react";
import {
    ChevronDown,
    Headset,
    Plus,
    Ticket,
    X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
    createSupportTicket,
    getSupportChat,
} from "../../redux/slices/support/supportThunk";

const priorityOptions = [
    { value: "CRITICAL", label: "Critical" },
    { value: "HIGH", label: "High" },
    { value: "NORMAL", label: "Normal" },
    { value: "LOW", label: "Low" },
];

// ── Create Ticket Modal ──────────────────────────────────────────────────────

function CreateTicketModal({ open, onClose }) {
    const dispatch = useDispatch();
    const conversations = useSelector((state) => state.support.conversations);

    const clientId = useSelector(
        (state) =>
            state.auth.user?.data?.Id || state.auth.user?.Id || "",
    );
    const userRole = useSelector(
        (state) =>
            state.auth.user?.data?.Role || state.auth.user?.Role || "",
    );

    const isClient =
        userRole.toLowerCase() === "client";

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("NORMAL");
    const [selectedClientId, setSelectedClientId] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Build a unique client list from conversations (for agents to pick from)
    const clients = [];
    const seen = new Set();

    for (const c of conversations) {
        if (c.client_id && !seen.has(c.client_id)) {
            seen.add(c.client_id);
            clients.push({ id: c.client_id, name: c.client_name || c.client_id });
        }
    }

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

        if (!title.trim()) {
            toast.error("A subject is required.");
            return;
        }

        const resolvedClientId = isClient
            ? clientId
            : selectedClientId;

        if (!resolvedClientId) {
            toast.error("Please select a client for this ticket.");
            return;
        }

        setSubmitting(true);

        try {
            await dispatch(
                createSupportTicket({
                    title: title.trim(),
                    description: description.trim(),
                    priority,
                    client_id: resolvedClientId,
                }),
            ).unwrap();

            toast.success("Ticket created successfully.");
            onClose();

            // Re-fetch the queue so the new ticket appears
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
                                {isClient
                                    ? "Raise a ticket — we'll respond within the SLA window"
                                    : "Open a ticket on behalf of a client"}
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
                    {/* Client selector (agents only) */}
                    {!isClient && (
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                                Client <span className="text-red-500">*</span>
                            </label>

                            <div className="relative">
                                {clients.length > 0 ? (
                                    <>
                                        <select
                                            value={selectedClientId}
                                            onChange={(e) =>
                                                setSelectedClientId(
                                                    e.target.value,
                                                )
                                            }
                                            required
                                            className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 pr-10 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                        >
                                            <option value="">
                                                Select a client…
                                            </option>

                                            {clients.map((c) => (
                                                <option
                                                    key={c.id}
                                                    value={c.id}
                                                >
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={15}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                    </>
                                ) : (
                                    <input
                                        type="text"
                                        value={selectedClientId}
                                        onChange={(e) =>
                                            setSelectedClientId(e.target.value)
                                        }
                                        placeholder="Enter client ID"
                                        required
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                    />
                                )}
                            </div>
                        </div>
                    )}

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
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {submitting ? (
                                "Creating…"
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

// ── Header ───────────────────────────────────────────────────────────────────

export default function SupportHeader({ unread = 0, open = 0 }) {
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Headset size={22} />
                    </div>

                    <div>
                        <h1 className="text-xl font-semibold text-slate-900">
                            Support
                        </h1>

                        <p className="text-sm text-slate-500">
                            Work the ticket queue and watch service levels.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                        {open} open
                    </span>

                    {unread > 0 && (
                        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                            {unread} unread
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.98]"
                    >
                        <Plus size={16} />
                        Create Ticket
                    </button>
                </div>
            </div>

            <CreateTicketModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
            />
        </>
    );
}
