import { CircleCheckBig, ListTodo, PlayCircle, Rocket } from "lucide-react";

const statCards = [
    {
        key: "total",
        label: "Total Sprints",
        icon: Rocket,
        iconClass: "bg-blue-100 text-blue-600",
        valueClass: "text-gray-900",
        statuses: null,
    },
    {
        key: "planned",
        label: "Planned",
        icon: ListTodo,
        iconClass: "bg-slate-100 text-slate-600",
        valueClass: "text-gray-900",
        statuses: ["Planned"],
    },
    {
        key: "active",
        label: "Active",
        icon: PlayCircle,
        iconClass: "bg-blue-100 text-blue-600",
        valueClass: "text-blue-600",
        statuses: ["Active"],
    },
    {
        key: "completed",
        label: "Completed",
        icon: CircleCheckBig,
        iconClass: "bg-emerald-100 text-emerald-600",
        valueClass: "text-emerald-600",
        statuses: ["Completed"],
    },
];

export default function StatsCards({ sprints = [] }) {
    return (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => {
                const Icon = card.icon;

                const count = card.statuses
                    ? sprints.filter((sprint) => card.statuses.includes(sprint?.status))
                          .length
                    : sprints.length;

                return (
                    <div
                        key={card.key}
                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-500">
                                {card.label}
                            </p>

                            <span
                                className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.iconClass}`}
                            >
                                <Icon size={20} />
                            </span>
                        </div>

                        <p
                            className={`mt-3 text-3xl font-bold ${card.valueClass}`}
                        >
                            {count}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
