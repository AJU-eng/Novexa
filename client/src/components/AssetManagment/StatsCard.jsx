import {
    Users,
    UserCheck,
    Plane,
    Laptop,
    Clock,
    Verified,
    VerifiedIcon,
    UserX,
    Hourglass,
    Monitor,
    Package,
    Wrench,
} from "lucide-react";


export default function StatsCards({ data }) {
  
    const stats = [
        {
            title: "Total Assets",
            value: data?.length,
            icon: Monitor,
            bg: "bg-blue-50",
            color: "text-blue-700",
        },
        {
            title: "Assigned Assets",
            value: data?.filter((asset)=>asset.status=='Assigned').length,
            icon: UserCheck,
            bg: "bg-green-50",
            color: "text-green-600",
        },
        {
            title: "Available Assets",
            value: data?.filter((asset)=>asset.status=='Available').length,
            icon: Package,
            bg: "bg-orange-50",
            color: "text-orange-500",
        },
        {
            title: "Under Maintenance",
            // value: totalWrkHours,
            icon: Wrench,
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