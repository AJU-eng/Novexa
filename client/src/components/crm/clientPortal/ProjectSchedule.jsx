import { CalendarDays, TriangleAlert, Wallet } from "lucide-react";
import {
    daysLeft,
    formatCurrency,
    formatDate,
    isOverdue,
} from "../../project/projectUtils";

export default function ProjectSchedule({ project, client }) {
    if (!project) {
        return (
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="text-sm font-bold text-slate-950">Schedule</h2>

                <p className="py-4 text-center text-xs text-slate-500">
                    Select a project to see its schedule.
                </p>
            </section>
        );
    }

    const remaining = daysLeft(project.expectedDead_line);
    const overdue = isOverdue(project);
    const budget = Number(project.budget);
    const contractValue = Number(client?.contract_value);

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-950">Schedule &amp; Contract</h2>

                <span
                    className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${
                        overdue
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    }`}
                >
                    {overdue
                        ? "Overdue"
                        : remaining !== null && remaining >= 0
                          ? `${remaining}d remaining`
                          : "No deadline set"}
                </span>
            </div>

            <dl className="space-y-2 text-[11px]">
                <Row label="Started" value={formatDate(project.start_date)} />

                <Row
                    label="Target"
                    value={formatDate(project.expectedDead_line)}
                    highlight={overdue}
                />

                {project.actual_completion && (
                    <Row
                        label="Completed"
                        value={formatDate(project.actual_completion)}
                    />
                )}

                {Number.isFinite(budget) && budget > 0 && (
                    <Row label="Budget" value={formatCurrency(project.budget)} />
                )}

                {Number.isFinite(contractValue) && contractValue > 0 && (
                    <Row
                        label="Contract value"
                        value={formatCurrency(client.contract_value)}
                    />
                )}

                {client?.renewal_date && (
                    <Row
                        label="Renewal"
                        value={formatDate(client.renewal_date)}
                    />
                )}
            </dl>

            {overdue && (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-red-600">
                    <TriangleAlert size={13} />
                    This project passed its expected deadline.
                </p>
            )}

            {!client && (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Wallet size={13} />
                    No client contract linked to this project.
                </p>
            )}

            {!project.start_date && !project.expectedDead_line && (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <CalendarDays size={13} />
                    No dates recorded for this project.
                </p>
            )}
        </section>
    );
}

function Row({ label, value, highlight = false }) {
    return (
        <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">{label}</dt>
            <dd
                className={`text-right font-semibold ${
                    highlight ? "text-red-600" : "text-slate-700"
                }`}
            >
                {value}
            </dd>
        </div>
    );
}
