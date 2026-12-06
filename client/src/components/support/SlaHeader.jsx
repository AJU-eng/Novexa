import { Timer } from "lucide-react";

export default function SlaHeader({ period, onPeriodChange, periods = [] }) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Timer size={22} />
                </div>

                <div>
                    <h1 className="text-xl font-semibold text-slate-900">
                        SLA Monitoring
                    </h1>

                    <p className="text-sm text-slate-500">
                        Track service level commitments and anything at risk of
                        breaching.
                    </p>
                </div>
            </div>

            {periods.length > 0 && (
                <div className="flex items-center gap-2">
                    <label
                        htmlFor="slaPeriod"
                        className="text-sm text-slate-500"
                    >
                        Period
                    </label>

                    <select
                        id="slaPeriod"
                        value={period}
                        onChange={(event) => onPeriodChange?.(event.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-500"
                    >
                        {periods.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
}
