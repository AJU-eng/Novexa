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
    PercentDiamond,
    Clock3,
    CheckCircle2,
    CircleX,
    Leaf,
} from "lucide-react";
import { useState, useEffect } from "react";


export default function StatsCards({ leaves, totalLeaves }) {
    const [avgLoginTime, setAvg] = useState(null)
    const [onTime, setOntime] = useState(null)
    const [absent, setAbsent] = useState(null)
    const [totalWrkHours, setTotalWrkHours] = useState(null)
    // useEffect(() => {
    //     if (employees) {
    //         const avgTime =
    //             employees?.reduce((sum, emp) => {
    //                 return sum + new Date(emp?.check_in?.String).getTime();
    //             }, 0) / employees.length;

    //         setAvg(
    //             new Date(avgTime).toLocaleTimeString("en-IN", {
    //                 timeZone: "Asia/Kolkata",
    //                 hour: "2-digit",
    //                 minute: "2-digit",
    //                 hour12: true,
    //             })
    //         );
    //         const officeStartMinutes = 9 * 60 + 30;


    //         const onTimeCount = employees.filter((employee) => {
    //             if (!employee?.check_in?.Valid) return false;

    //             const date = new Date(employee.check_in.String);

    //             const formatter = new Intl.DateTimeFormat("en-IN", {
    //                 timeZone: "Asia/Kolkata",
    //                 hour: "2-digit",
    //                 minute: "2-digit",
    //                 hourCycle: "h23",
    //             });

    //             const parts = formatter.formatToParts(date);

    //             const hour = Number(parts.find(p => p.type === "hour").value);
    //             const minute = Number(parts.find(p => p.type === "minute").value);

    //             return hour * 60 + minute === officeStartMinutes;
    //         }).length;
    //         setOntime(onTimeCount)
    //         // setAbsent(employees.filter((employee) => employee.status == "On Leave").length || "--")
    //         // setTotalWrkHours(employees.filter((employee) => employee.status == "On remote").length || "--")
    //     }
    // }, [employees])



    const stats = [
        {
            title: "TOTAL PENDING",
            value: totalLeaves.filter((i) => i.status == "PENDING").length,
            icon: Clock3,
            bg: "bg-blue-50",
            color: "text-blue-700",
        },
        {
            title: "APPROVED (MONTH)",
            value: leaves?.approvedOnThisMonth,
            icon: CheckCircle2,
            bg: "bg-green-50",
            color: "text-green-600",
        },
        {
            title: "REJECTED (MONTH)",
            value: leaves?.rejectedOnThisMonth,
            icon: CircleX,
            bg: "bg-orange-50",
            color: "text-orange-500",
        },
        {
            title: "LEAVES TODAY",
            value: leaves?.leavesToday,
            icon: Leaf,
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
                                    {item.value}
                                </h3>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}