import { useState } from "react";
import { FileText, X } from "lucide-react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import {
    GetLeaveRequestData,
    RejectLeave,
} from "../../redux/slices/user/userThunk";

const messageFrom = (error, fallback) =>
    error?.err || error?.error || error?.message || fallback;

export default function AddLeaveReason({ open, onClose, leave }) {
    const [reason, setReason] = useState("");
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const dispatch = useDispatch();

    if (!open) return null;

    const close = () => {
        setReason("");
        setFormError("");
        onClose();
    };

    const handleSave = async () => {
        // The reason is the only thing the employee gets to see, so a blank one
        // is refused here instead of being stored and shown as nothing.
        if (!reason.trim()) {
            setFormError("Give a reason. The employee will see this.");

            return;
        }

        setFormError("");
        setSubmitting(true);

        try {
            await dispatch(
                RejectLeave({
                    id: leave.id,
                    reason: reason.trim(),
                    status: "REJECTED",
                })
            ).unwrap();

            dispatch(GetLeaveRequestData());
            toast.success("Leave rejected.");
            close();
        } catch (error) {
            toast.error(
                messageFrom(error, "Unable to reject this leave.")
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm">
            <div className="flex justify-center pt-16">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100">
                                <FileText
                                    size={20}
                                    className="text-red-700"
                                />
                            </div>

                            <div>
                                <h2 className="font-semibold text-slate-800">
                                    Reject Leave
                                </h2>

                                <p className="text-sm text-gray-500">
                                    The employee will see this reason.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={close}
                            className="rounded-lg p-2 hover:bg-gray-100"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="space-y-4 p-6">
                        {formError && (
                            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {formError}
                            </p>
                        )}

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Reason for rejection
                                <span className="ml-1 text-red-500">
                                    *
                                </span>
                            </label>

                            <textarea
                                autoFocus
                                rows={4}
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Explain why this leave cannot be approved."
                                className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
                        <button
                            onClick={close}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={handleSave}
                            disabled={submitting}
                            className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            {submitting ? "Rejecting..." : "Reject"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
