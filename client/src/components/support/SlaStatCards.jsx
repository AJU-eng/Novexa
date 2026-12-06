import {
    Activity,
    CircleCheck,
    Clock,
    TrendingDown,
    TrendingUp,
    TriangleAlert,
} from "lucide-react";

const toneFor = (tone) =>
    ({
        good: {
            icon: "text-emerald-600",
            chip: "bg-emerald-50 text-emerald-600",
        },
        warn: {
            icon: "text-amber-600",
            chip: "bg-amber-50 text-amber-600",
        },
        bad: {
            icon: "text-red-600",
            chip: "bg-red-50 text-red-600",
        },
    })[tone] || {
        icon: "text-slate-600",
        chip: "bg-slate-50 text-slate-600",
    };

export default function SlaStatCards({ stats = [] }) {
    if (stats.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                No SLA data for this period yet.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const tone = toneFor(stat.tone);
                const Icon = stat.icon || Activity;
                const TrendIcon = stat.trend < 0 ? TrendingDown : TrendingUp;

                return (
                    <div
                        key={stat.label}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                                {stat.label}
                            </p>

                            <Icon size={18} className={tone.icon} />
                        </div>

                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {stat.value}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {stat.hint}
                        </p>

                        {stat.trend !== undefined && (
                            <span
                                className={`mt-2 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${tone.chip}`}
                            >
                                <TrendIcon size={11} />
                                {Math.abs(stat.trend)}% vs last period
                            </span>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export function SlaSummary({ compliance, breaches, inSla, total }) {
    const cards = [
        {
            label: "COMPLIANCE",
            value: `${compliance}%`,
            icon: CircleCheck,
            tone: compliance >= 95 ? "good" : compliance >= 85 ? "warn" : "bad",
        },
        {
            label: "TIKETS WITHIN SLA",
            value: `${inSla}/${total}`,
            icon: Clock,
            tone: inSla === total ? "good" : "warn",
        },
        {
            label: "BREACHES",
            value: breaches,
            icon: TriangleAlert,
            tone: breaches > 0 ? "bad" : "good",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {cards.map((card) => {
                const tone = toneFor(card.tone);
                const Icon = card.icon;

                return (
                    <div
                        key={card.label}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                        <Icon size={22} className={tone.icon} />

                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                                {card.label}
                            </p>

                            <p className="text-xl font-bold text-slate-900">
                                {card.value}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
