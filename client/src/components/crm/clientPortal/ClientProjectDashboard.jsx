import ProjectHeader from "../components/client-portal/ProjectHeader";
import StatsGrid from "../components/client-portal/StatsGrid";
import DeliverablesPanel from "../components/client-portal/DeliverablesPanel";
import StagingSandbox from "../components/client-portal/StagingSandbox";
import ContractMilestones from "../components/client-portal/ContractMilestones";
import TechLeadCard from "../components/client-portal/TechLeadCard";

export default function ClientProjectDashboard() {
    return (
        <div className="min-h-screen bg-slate-50 p-3 md:p-5">
            <div className="mx-auto max-w-[1500px] space-y-4">
                <ProjectHeader />

                <StatsGrid />

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_0.95fr]">
                    <DeliverablesPanel />

                    <div className="space-y-4">
                        <StagingSandbox />
                        <ContractMilestones />
                        <TechLeadCard />
                    </div>
                </div>
            </div>
        </div>
    );
}