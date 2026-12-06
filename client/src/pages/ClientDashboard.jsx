import DeliverablesPanel from "../components/crm/clientPortal/DeliverablesPanel";
import ProjectHeader from "../components/crm/clientPortal/ProjectHeader";
import ProjectSchedule from "../components/crm/clientPortal/ProjectSchedule";
import ProjectTeamCard from "../components/crm/clientPortal/ProjectTeamCard";
import SprintTimeline from "../components/crm/clientPortal/SprintTimeline";
import StatsGrid from "../components/crm/clientPortal/StatsGrid";
import useClientPortalData from "../components/crm/clientPortal/useClientPortalData";
import { useNavigate } from "react-router-dom";
import { Headset } from "lucide-react";

export default function ClientProjectDashboard() {
    const {
        projects,
        project,
        client,
        sprints,
        currentSprint,
        deliverables,
        workTypeNames,
        members,
        membersLoading,
        loading,
        error,
        reload,
        selectedProjectId,
        setSelectedProjectId,
    } = useClientPortalData();

    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50 p-3 md:p-5">
            <div className="mx-auto max-w-[1500px] space-y-4">
                {/* Support access button – fixed bottom right */}
                <button
                    type="button"
                    onClick={() => navigate("/clientSupport")}
                    className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-slate-800 hover:shadow-xl active:scale-95"
                >
                    <Headset size={18} />
                    Support
                </button>

                <ProjectHeader
                    projects={projects}
                    project={project}
                    client={client}
                    currentSprint={currentSprint}
                    sprintCount={sprints.length}
                    selectedProjectId={selectedProjectId}
                    onSelectProject={setSelectedProjectId}
                />

                <StatsGrid
                    backlogs={deliverables}
                    projects={projects}
                    loading={loading}
                    error={error}
                    onRetry={reload}
                />

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_0.95fr]">
                    <DeliverablesPanel
                        deliverables={deliverables}
                        workTypeNames={workTypeNames}
                        project={project}
                    />

                    <div className="space-y-4">
                        <ProjectSchedule project={project} client={client} />
                        <SprintTimeline sprints={sprints} project={project} />
                        <ProjectTeamCard
                            members={members}
                            loading={membersLoading}
                            project={project}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
