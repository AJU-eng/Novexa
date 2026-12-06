import { CircleCheck, Minus, TriangleAlert } from "lucide-react";

const statusStyles = {
    Met: "bg-emerald-50 text-emerald-700",
    Breached: "bg-red-50 text-red-700",
    "At risk": "bg-amber-50 text-amber-700",
};

const StatusIcon = {
    Met: CircleCheck,
    Breached: TriangleAlert,
    "At risk": Minus,
};

export default function SlaTargetsTable({ targets = [] }) {
    if (targets.length === 0) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <p className="text-sm text-slate-500">
                    No SLA targets configured.
                </p>
            </div>
        );
    }

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-950">
                    Commitment Targets
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                    Agreed service levels measured against actual performance.
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px]">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Commitment
                            </th>
                            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Target
                            </th>
                            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Actual
                            </th>
                            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {targets.map((target) => {
                            const Icon = StatusIcon[target.status] || Minus;

                            return (
                                <tr
                                    key={target.label}
                                    className="border-b border-slate-50 transition last:border-b-0 hover:bg-slate-50"
                                >
                                    <td className="px-5 py-3.5">
                                        <p className="text-sm font-medium text-slate-900">
                                            {target.label}
                                        </p>

                                        {target.note && (
                                            <p className="mt-0.5 text-xs text-slate-400">
                                                {target.note}
                                            </p>
                                        )}
                                    </td>

                                    <td className="px-5 py-3.5 text-sm text-slate-600">
                                        {target.target}
                                    </td>

                                    <td className="px-5 py-3.5 text-sm font-semibold text-slate-800">
                                        {target.actual}
                                    </td>

                                    <td className="px-5 py-3.5">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                                                statusStyles[target.status] ||
                                                statusStyles.Met
                                            }`}
                                        >
                                            <Icon size={12} />
                                            {target.status}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
