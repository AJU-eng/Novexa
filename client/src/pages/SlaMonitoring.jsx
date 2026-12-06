import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getSlaMonitoring } from "../redux/slices/support/supportThunk";
import SlaAttentionList from "../components/support/SlaAttentionList";
import SlaHeader from "../components/support/SlaHeader";
import SlaStatCards, {
    SlaSummary,
} from "../components/support/SlaStatCards";
import SlaTargetsTable from "../components/support/SlaTargetsTable";
import UptimeBars from "../components/support/UptimeBars";

export default function SlaMonitoring() {
    const dispatch = useDispatch();

    const sla = useSelector((state) => state.support.sla);
    const loading = useSelector((state) => state.support.slaLoading);

    // The period the user has picked. Held separately from the loaded payload
    // so the dropdown does not jump back to whatever the last response was for
    // while a new one is in flight.
    const [period, setPeriod] = useState("this_month");

    useEffect(() => {
        dispatch(getSlaMonitoring(period));
    }, [dispatch, period]);

    if (!sla) {
        return (
            <div className="space-y-6">
                <SlaHeader
                    period={period}
                    onPeriodChange={setPeriod}
                    periods={[]}
                />

                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                    <Timer
                        size={26}
                        className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm font-medium text-slate-700">
                        {loading
                            ? "Loading SLA performance..."
                            : "No SLA data available."}
                    </p>
                </div>
            </div>
        );
    }

    const periods = sla.periods.map((item) => item.label);

    const activeLabel =
        sla.periods.find((item) => item.key === sla.period)?.label ||
        sla.period;

    return (
        <div className="space-y-6">
            <SlaHeader
                period={activeLabel}
                onPeriodChange={(label) => {
                    const match = sla.periods.find(
                        (item) => item.label === label,
                    );

                    if (match) setPeriod(match.key);
                }}
                periods={periods}
            />

            <SlaStatCards
                stats={sla.stats}
                loading={loading}
            />

            <SlaSummary {...sla.summary} />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
                <SlaTargetsTable targets={sla.targets} />

                <div className="space-y-5">
                    <SlaAttentionList items={sla.attention} />

                    <UptimeBars points={sla.uptime} goal={sla.goal} />
                </div>
            </div>
        </div>
    );
}
