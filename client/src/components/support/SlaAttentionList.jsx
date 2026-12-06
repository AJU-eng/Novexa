import { CalendarClock, ChevronRight, TriangleAlert } from "lucide-react";

export default function SlaAttentionList({ items = [] }) {
    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                    <h2 className="text-sm font-bold text-slate-950">
                        Needs Attention
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Commitments close to breaching, or already breached.
                    </p>
                </div>

                <span className="rounded-md bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                    {items.length} open
                </span>
            </div>

            {items.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-10 text-center">
                    <TriangleAlert size={28} className="text-slate-300" />

                    <p className="mt-2 text-sm font-medium text-slate-700">
                        Nothing at risk
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        Every commitment is currently inside its target.
                    </p>
                </div>
            ) : (
                <ul>
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className="flex items-center gap-3 border-b border-slate-50 px-5 py-3.5 transition last:border-b-0 hover:bg-slate-50"
                        >
                            <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                    item.breached
                                        ? "bg-red-50 text-red-600"
                                        : "bg-amber-50 text-amber-600"
                                }`}
                            >
                                <TriangleAlert size={16} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-slate-900">
                                    {item.title}
                                </p>

                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                    <CalendarClock size={11} />
                                    {item.dueLabel}
                                </p>
                            </div>

                            <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                    item.breached
                                        ? "bg-red-50 text-red-700"
                                        : "bg-amber-50 text-amber-700"
                                }`}
                            >
                                {item.breached ? "Breached" : item.timeLeft}
                            </span>

                            <ChevronRight
                                size={15}
                                className="shrink-0 text-slate-300"
                            />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
