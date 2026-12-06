import { formatDate, statusStyles } from "../sprint/sprintUtils";

// What the selected sprint is and how far through it is. The board's column
// counts already say how many tasks sit in each column, so this only carries the
// headline: the sprint's own dates and the share of it that is done.
export default function SprintSummary({ sprint, items = [] }) {
    if (!sprint) return null;

    const done = items.filter((item) => item.status === "Completed").length;

    const percent = items.length
        ? Math.round((done / items.length) * 100)
        : 0;

    return (
        <div className="mt-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                            {sprint.sprint_number ?? "—"}
                        </span>

                        <h2 className="truncate text-base font-semibold text-slate-900">
                            {sprint.name || "Untitled sprint"}
                        </h2>

                        <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                statusStyles[sprint.status] ||
                                "bg-gray-100 text-gray-700"
                            }`}
                        >
                            {sprint.status || "—"}
                        </span>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-400">
                        {formatDate(sprint.start_date)} to{" "}
                        {formatDate(sprint.end_date)}
                    </p>
                </div>

                <div className="w-full lg:max-w-xs">
                    <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-slate-600">
                            Progress
                        </span>

                        <span className="text-sm text-slate-500">
                            <span className="font-semibold text-slate-800">
                                {done}
                            </span>{" "}
                            of {items.length} done
                        </span>
                    </div>

                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${percent}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
