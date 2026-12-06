import { TriangleAlert, Trash2, X } from "lucide-react";

export default function DeleteSprintModal({
    item,
    projectName,
    onClose,
    onConfirm,
    submitting = false,
}) {
    if (!item) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                        <TriangleAlert size={22} />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                        <X size={18} />
                    </button>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    Delete sprint {item.sprint_number}?
                </h3>

                <p className="mt-2 text-sm text-gray-600">
                    <span className="font-medium text-gray-900">
                        {item.name || "Untitled sprint"}
                    </span>{" "}
                    will be permanently removed from{" "}
                    {projectName || item.project_id}. This action cannot be
                    undone.
                </p>

                <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                    Sprint numbers are never reused. If a sprint 2 is deleted
                    while a sprint 3 exists, the next sprint created will be
                    number 4.
                </p>

                {(item.item_total || 0) > 0 && (
                    <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                        The{" "}
                        <span className="font-semibold">
                            {item.item_total} backlog item
                            {item.item_total === 1 ? "" : "s"}
                        </span>{" "}
                        in this sprint will not be deleted. They go back to the
                        unassigned backlog and the next sprint created for the
                        project will pick them up.
                    </p>
                )}

                <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={() => onConfirm?.(item)}
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Trash2 size={17} />
                        {submitting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}
