export default function StatCard({
    title,
    value,
    description,
    meta,
    icon: Icon,
    progress,
    iconClass = "text-blue-700",
    progressClass = "bg-emerald-600",
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
                <div className="text-[11px] font-semibold tracking-wide text-slate-500">
                    {title}
                </div>

                <Icon size={18} className={iconClass} />
            </div>

            <h3 className="mt-2 text-xl font-bold text-slate-950">
                {value}
            </h3>

            {meta && (
                <p className="mt-1 text-[11px] font-medium text-blue-700">
                    {meta}
                </p>
            )}

            {progress !== undefined && (
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className={`h-full rounded-full ${progressClass}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}

            <p className="mt-2 text-[11px] text-slate-500">
                {description}
            </p>
        </div>
    );
}