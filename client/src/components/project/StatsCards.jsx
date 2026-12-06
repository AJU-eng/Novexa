import {
    FolderKanban,
    Rocket,
    CircleCheck,
    ClockAlert,
} from "lucide-react";
import { isOverdue } from "./projectUtils";

export default function StatsCards({ projects }) {
    const list = projects || [];

    const stats = [
        {
            title: "Total Projects",
            value: list.length,
            icon: FolderKanban,
            bg: "bg-blue-50",
            color: "text-blue-700",
        },
        {
            title: "Active Projects",
            value: list.filter((project) => project?.status === "Active").length,
            icon: Rocket,
            bg: "bg-green-50",
            color: "text-green-600",
        },
        {
            title: "Completed Projects",
            value: list.filter((project) => project?.status === "Completed")
                .length,
            icon: CircleCheck,
            bg: "bg-orange-50",
            color: "text-orange-500",
        },
        {
            title: "Overdue Projects",
            value: list.filter(isOverdue).length,
            icon: ClockAlert,
            bg: "bg-indigo-50",
            color: "text-indigo-600",
        },
    ];

    return (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
                const Icon = item.icon;

                return (
                    <div
                        key={item.title}
                        className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.bg}`}
                            >
                                <Icon
                                    size={18}
                                    className={item.color}
                                />
                            </div>

                            <div>
                                <p className="text-[12px] font-semibold uppercase tracking-widest text-slate-400">
                                    {item.title}
                                </p>

                                <h3 className={`mt-1 text-2xl font-bold ${item.color}`}>
                                    {item?.value}
                                </h3>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
