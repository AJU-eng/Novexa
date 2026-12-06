import { Check, Circle } from "lucide-react";
import { formatDate } from "../../project/projectUtils";

const stateFor = (status) => {
    if (status === "Completed") return "done";
    if (status === "Active") return "active";

    return "pending";
};

export default function SprintTimeline({ sprints = [], project }) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-950">Sprint Timeline</h2>

                <span className="truncate text-[10px] text-slate-500">
                    {project?.name || "No project"}
                </span>
            </div>

            {sprints.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                    No sprints planned for this project yet.
                </p>
            ) : (
                <div className="space-y-0">
                    {sprints.map((sprint, index) => {
                        const state = stateFor(sprint.status);

                        return (
                            <div
                                key={sprint.id}
                                className="relative flex gap-3 pb-5 last:pb-0"
                            >
                                {index !== sprints.length - 1 && (
                                    <div className="absolute left-[7px] top-4 h-full w-px bg-slate-200" />
                                )}

                                <div
                                    className={`relative z-10 mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                        state === "done"
                                            ? "bg-emerald-600 text-white"
                                            : state === "active"
                                              ? "bg-blue-700 text-white"
                                              : "bg-slate-100 text-slate-300"
                                    }`}
                                >
                                    {state === "done" ? (
                                        <Check size={10} />
                                    ) : (
                                        <Circle size={7} fill="currentColor" />
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <p
                                        className={`text-[11px] font-semibold ${
                                            state === "active"
                                                ? "text-blue-700"
                                                : "text-slate-800"
                                        }`}
                                    >
                                        Sprint {sprint.sprint_number}
                                        {sprint.name ? ` • ${sprint.name}` : ""}
                                    </p>

                                    <p className="mt-0.5 text-[10px] text-slate-500">
                                        {sprint.status}
                                        {sprint.start_date || sprint.end_date
                                            ? ` • ${formatDate(
                                                  sprint.start_date,
                                              )} to ${formatDate(sprint.end_date)}`
                                            : ""}
                                    </p>

                                    {sprint.item_total > 0 && (
                                        <p className="mt-0.5 text-[10px] text-slate-500">
                                            {sprint.item_done}/{sprint.item_total} items
                                            completed
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
