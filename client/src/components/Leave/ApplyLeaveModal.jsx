import { useState } from "react";
import { CalendarDays, Check, Info, Leaf, X } from "lucide-react";

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const selectClass =
    "w-full appearance-none rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const emptyForm = {
    leaveTypeId: "",
    fromDate: "",
    toDate: "",
    isHalfDay: false,
    reason: "",
};

const REASON_LIMIT = 300;

// The database runs on GMT and the server refuses a start date before its own
// today, so the browser is not allowed to offer an earlier one either.
const todayInput = () => new Date().toISOString().slice(0, 10);

const dayCount = (from, to) => {
    if (!from || !to) return null;

    const start = new Date(`${from}T00:00:00Z`).getTime();
    const end = new Date(`${to}T00:00:00Z`).getTime();

    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;

    return Math.round((end - start) / 86400000) + 1;
};

export default function ApplyLeaveModal({
    open,
    onClose,
    onSubmit,
    leaveTypes = [],
    submitting = false,
    error = "",
}) {
    // The page mounts this fresh each time it opens, so seeding on mount is
    // enough to reset the form between opens.
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");

    if (!open) return null;

    const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

    const onFromDate = (value) => {
        // Keep the range valid as it is typed rather than complaining after.
        const patch = { fromDate: value };

        if (form.toDate && form.toDate < value) patch.toDate = value;

        set(patch);
    };

    const onToDate = (value) => {
        const patch = { toDate: value };

        if (form.fromDate && form.fromDate > value) patch.fromDate = value;

        set(patch);
    };

    const onHalfDay = (checked) => {
        // A half day is one day, so the range collapses onto the start date.
        if (checked) set({ isHalfDay: true, toDate: form.fromDate });
        else set({ isHalfDay: false });
    };

    const validate = () => {
        if (!form.leaveTypeId) return "Choose a leave type.";

        if (!form.fromDate) return "Choose the first day of the leave.";

        if (!form.isHalfDay && !form.toDate)
            return "Choose the last day of the leave.";

        if (!form.isHalfDay && form.toDate < form.fromDate)
            return "The last day cannot be before the first day.";

        if (form.fromDate < todayInput())
            return "Leave cannot start on a past date.";

        if (!form.reason.trim()) return "Give a reason for the leave.";

        if (form.reason.trim().length > REASON_LIMIT)
            return `Reason cannot exceed ${REASON_LIMIT} characters.`;

        return "";
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const message = validate();

        if (message) {
            setFormError(message);

            return;
        }

        setFormError("");

        onSubmit?.({
            leavetype_id: form.leaveTypeId,
            from_date: form.fromDate,
            to_date: form.isHalfDay ? form.fromDate : form.toDate,
            is_half_day: form.isHalfDay,
            reason: form.reason.trim(),
        });
    };

    const days = form.isHalfDay ? 0.5 : dayCount(form.fromDate, form.toDate);

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                            <Leaf size={20} className="text-blue-700" />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Apply for Leave
                            </h2>

                            <p className="text-sm text-slate-500">
                                Your request goes to HR for approval.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-gray-100"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5">
                        {formError && (
                            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {formError}
                            </p>
                        )}

                        {error && (
                            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        {leaveTypes.length === 0 && (
                            <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                                <Info
                                    size={14}
                                    className="mt-0.5 shrink-0"
                                />

                                No leave types are set up yet. Ask HR to add
                                one before applying.
                            </p>
                        )}

                        {/* Leave type */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Leave type
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <select
                                value={form.leaveTypeId}
                                onChange={(e) =>
                                    set({ leaveTypeId: e.target.value })
                                }
                                className={selectClass}
                            >
                                <option value="">Select a leave type</option>

                                {leaveTypes.map((type) => (
                                    <option key={type.id} value={type.id}>
                                        {type.type}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    From
                                    <span className="ml-1 text-red-500">
                                        *
                                    </span>
                                </label>

                                <div className="relative">
                                    <input
                                        type="date"
                                        value={form.fromDate}
                                        min={todayInput()}
                                        onChange={(e) =>
                                            onFromDate(e.target.value)
                                        }
                                        className={`${inputClass} pr-10`}
                                    />

                                    <CalendarDays
                                        size={16}
                                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    To
                                    {!form.isHalfDay && (
                                        <span className="ml-1 text-red-500">
                                            *
                                        </span>
                                    )}
                                </label>

                                <div className="relative">
                                    <input
                                        type="date"
                                        value={form.toDate}
                                        min={
                                            form.fromDate || todayInput()
                                        }
                                        disabled={form.isHalfDay}
                                        onChange={(e) =>
                                            onToDate(e.target.value)
                                        }
                                        className={`${inputClass} pr-10 disabled:bg-gray-50 disabled:text-gray-400`}
                                    />

                                    <CalendarDays
                                        size={16}
                                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Half day */}
                        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 px-4 py-3 transition hover:bg-gray-50">
                            <input
                                type="checkbox"
                                checked={form.isHalfDay}
                                onChange={(e) =>
                                    onHalfDay(e.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />

                            <span>
                                <span className="block text-sm font-medium text-slate-700">
                                    Half day
                                </span>

                                <span className="block text-xs text-slate-500">
                                    Only the first day counts, and it counts as
                                    half.
                                </span>
                            </span>
                        </label>

                        {days != null && (
                            <p className="text-sm text-slate-500">
                                {form.isHalfDay
                                    ? "Half a day"
                                    : `${days} ${days === 1 ? "day" : "days"}`}
                            </p>
                        )}

                        {/* Reason */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Reason
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <textarea
                                rows={3}
                                value={form.reason}
                                onChange={(e) =>
                                    set({ reason: e.target.value })
                                }
                                placeholder="Briefly say why you need this leave."
                                className={`${inputClass} resize-none`}
                            />

                            <p className="mt-1.5 text-right text-xs text-gray-400">
                                {form.reason.trim().length}/{REASON_LIMIT}
                            </p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                submitting || leaveTypes.length === 0
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Check size={17} />

                            {submitting ? "Applying..." : "Apply"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
