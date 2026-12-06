import { Activity } from "lucide-react";

export default function UptimeBars({ points = [], goal = 99.5 }) {
    const max = Math.max(...points.map((point) => point.value), goal, 1);

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-950">
                        <Activity size={16} className="text-blue-700" />
                        Availability Trend
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Measured against a {goal}% availability goal.
                    </p>
                </div>
            </div>

            {points.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                    No availability data recorded yet.
                </p>
            ) : (
                <>
                    <div className="mt-6 flex h-36 items-end gap-2">
                        {points.map((point) => {
                            const height = Math.max(
                                (point.value / max) * 100,
                                4,
                            );

                            const below = point.value < goal;

                            return (
                                <div
                                    key={point.label}
                                    className="group flex flex-1 flex-col items-center gap-2"
                                >
                                    <span className="text-[10px] font-semibold text-slate-500 opacity-0 transition group-hover:opacity-100">
                                        {point.value}%
                                    </span>

                                    <div
                                        className={`w-full rounded-t transition ${
                                            below
                                                ? "bg-red-400"
                                                : "bg-blue-600"
                                        }`}
                                        style={{ height: `${height}%` }}
                                    />

                                    <span className="text-[10px] text-slate-400">
                                        {point.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-blue-600" />
                            Within goal
                        </span>

                        <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-red-400" />
                            Below goal
                        </span>
                    </div>
                </>
            )}
        </section>
    );
}
