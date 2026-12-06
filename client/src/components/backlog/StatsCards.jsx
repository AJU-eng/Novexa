import { CircleCheck, Inbox, ListTodo, Play } from "lucide-react";

export default function StatsCards({ backlogs = [] }) {
    const list = backlogs || [];

    const stats = [
        {
            title: "Total Items",
            value: list.length,
            icon: ListTodo,
            bg: "bg-blue-50",
            color: "text-blue-700",
        },
        {
            title: "Unassigned",
            // Work no sprint has picked up yet. The next sprint created for a
            // project claims these, so an empty sprint usually starts here.
            value: list.filter((item) => !item?.sprint_id).length,
            icon: Inbox,
            bg: "bg-slate-50",
            color: "text-slate-600",
        },
        {
            title: "In Progress",
            value: list.filter((item) => item?.status === "In Progress")
                .length,
            icon: Play,
            bg: "bg-green-50",
            color: "text-green-600",
        },
        {
            title: "Completed",
            value: list.filter((item) => item?.status === "Completed")
                .length,
            icon: CircleCheck,
            bg: "bg-emerald-50",
            color: "text-emerald-600",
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
                                <Icon size={18} className={item.color} />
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
