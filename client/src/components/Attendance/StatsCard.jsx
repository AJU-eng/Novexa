import { useMemo } from "react";
import {
    Clock,
    VerifiedIcon,
    UserX,
    Hourglass,
} from "lucide-react";

import {
    formatHours,
    formatMinutesOfDay,
    punchMinutes,
    workedHours,
} from "../../utils/attendanceTime";

const OFFICE_START_MINUTES = 9 * 60 + 30;

export default function StatsCards({ employees }) {
    const rows = useMemo(
        () => (Array.isArray(employees) ? employees : []),
        [employees],
    );

    // Averaged as minutes past midnight in the office zone rather than as
    // timestamps. Averaging timestamps dragged the result toward the middle of
    // the month, and every day without a punch contributed the epoch, which
    // pulled the mean to midnight and made the tile read "Invalid Date" on a
    // sparse month.
    const avgLoginTime = useMemo(() => {
        const seen = rows
            .map((emp) => punchMinutes(emp?.check_in))
            .filter((minutes) => minutes != null);

        if (seen.length === 0) return "--";

        const mean = seen.reduce((sum, value) => sum + value, 0) / seen.length;

        return formatMinutesOfDay(mean);
    }, [rows]);

    const onTime = useMemo(
        () =>
            rows.filter((emp) => punchMinutes(emp?.check_in) === OFFICE_START_MINUTES)
                .length,
        [rows],
    );

    const absent = useMemo(
        () => rows.filter((emp) => punchMinutes(emp?.check_in) == null).length,
        [rows],
    );

    // Each row is one employee on one day, so the hours add up across the board.
    const totalWrkHours = useMemo(
        () =>
            rows.reduce((sum, emp) => sum + (workedHours(emp?.check_in, emp?.check_out) ?? 0), 0),
        [rows],
    );

    const stats = [

        {
            title: "AVERAGE LOGIN TIME",
            value: avgLoginTime,
            icon: Clock,
            bg: "bg-blue-50",
            color: "text-blue-700",
        },
        {
            title: "ON-TIME TODAY",
            value: onTime,
            icon: VerifiedIcon,
            bg: "bg-green-50",
            color: "text-green-600",
        },
        {
            title: "ABSENT",
            value: absent,
            icon: UserX,
            bg: "bg-orange-50",
            color: "text-orange-500",
        },
        {
            title: "TOTAL WORKING HOURS",
            value: formatHours(totalWrkHours),
            icon: Hourglass,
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