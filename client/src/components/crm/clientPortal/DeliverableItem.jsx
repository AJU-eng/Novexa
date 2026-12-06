const statusStyles = {
    Pending: "bg-slate-100 text-slate-700",
    "In Progress": "bg-blue-100 text-blue-700",
    "In Review": "bg-amber-100 text-amber-700",
    Completed: "bg-emerald-100 text-emerald-700",
    "On Hold": "bg-red-100 text-red-700",
};

export default function DeliverableItem({ title, status, workType, sprintNumber, updatedAt }) {
    return (
        <article className="border-b border-slate-100 p-4 last:border-b-0">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-950">{title}</h3>

                        <span
                            className={`rounded px-2 py-1 text-[10px] font-medium ${
                                statusStyles[status] || "bg-slate-50 text-slate-600"
                            }`}
                        >
                            {status || "No status"}
                        </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        {workType && (
                            <span>
                                Focus:{" "}
                                <span className="font-semibold text-blue-700">
                                    {workType}
                                </span>
                            </span>
                        )}

                        <span>
                            Sprint:{" "}
                            <span className="font-semibold text-slate-700">
                                {sprintNumber ? `Sprint ${sprintNumber}` : "Unassigned"}
                            </span>
                        </span>

                        {updatedAt && (
                            <>
                                <span>•</span>
                                <span>
                                    Updated:{" "}
                                    <span className="font-semibold text-slate-700">
                                        {String(updatedAt).slice(0, 10)}
                                    </span>
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
