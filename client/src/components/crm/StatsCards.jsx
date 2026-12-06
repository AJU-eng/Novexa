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
    UserPlus,
    BadgeCheck,
} from "lucide-react";


export default function StatsCards({ data, onAddLead }) {

    const stats = [
        {
            title: "Total Leads",
            value: data?.length,
            icon: Users,
            bg: "bg-blue-50",
            color: "text-blue-700",
        },
        {
            title: "New Leads",
            value: data?.filter((lead)=>lead.status=='New').length,
            icon: UserPlus,
            bg: "bg-green-50",
            color: "text-green-600",
        },
        {
            title: "Qualified",
            value: data?.filter((asset)=>asset.status=='Qualified').length,
            icon: UserCheck,
            bg: "bg-orange-50",
            color: "text-orange-500",
        },
        {
            title: "Converted",
            value: data?.filter((asset)=>asset.status=='CONVERTED').length,
            icon: BadgeCheck,
            bg: "bg-indigo-50",
            color: "text-indigo-600",
        },
    ];

    return (
        <>

            <div className="flex justify-end mr-5">

                <button
                    onClick={onAddLead}
                    className="
                
                inline-flex items-center gap-2
                rounded-lg
                bg-blue-600
                px-4 py-2.5
                text-sm font-semibold text-white
                shadow-sm
                transition-all
                hover:bg-blue-700
                hover:shadow-md
                active:scale-[0.98]
            "
                >
                    <UserPlus size={17} strokeWidth={2} />

                    <span>Add Lead</span>
                </button>
            </div>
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
        </>
    );
}