import {
    Users,
    UserCheck,
    UserPlus,
    CalendarClock,
    RefreshCw,
} from "lucide-react";


export default function StatsCards({ data }) {

    const stats = [
        {
            title: "Total Clients",
            value: data?.length,
            icon: Users,
            bg: "bg-blue-50",
            color: "text-blue-700",
        },
        {
            title: "Active Clients",
            value: data?.filter((client) => client.status == 'Active').length || 0,
            icon: UserCheck,
            bg: "bg-green-50",
            color: "text-green-600",
        },
        {
            title: "Contract Expiring",

            value: data?.filter((client) => {
                if (!client.contract_end_date) return false;

                const endDate = new Date(client.contract_end_date);
                const today = new Date();

                // Ignore time and compare only dates
                today.setHours(0, 0, 0, 0);
                endDate.setHours(0, 0, 0, 0);

                return endDate <= today;
            }).length,


            icon: CalendarClock,
            bg: "bg-orange-50",
            color: "text-orange-500",
        },
        {
            title: "Renewals Due",
            value: data?.filter((client) => {
                if (!client.renewal_date) return false;

                const renewalDate = new Date(client.renewal_date);
                const today = new Date();

                renewalDate.setHours(0, 0, 0, 0);
                today.setHours(0, 0, 0, 0);

                return renewalDate <= today;
            }).length,
            icon: RefreshCw,
            bg: "bg-indigo-50",
            color: "text-indigo-600",
        },
    ];

    return (
        <>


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