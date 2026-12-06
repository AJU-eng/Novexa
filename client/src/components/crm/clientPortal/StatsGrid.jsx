import { useMemo } from "react";
import {
    Ban,
    CircleCheck,
    CirclePause,
    Clock,
    FolderKanban,
    Inbox,
    Info,
    Layers,
    ListTodo,
    Loader,
    Play,
    RefreshCw,
    Zap,
} from "lucide-react";
import { PROJECT_STATUS } from "../../project/projectApi";
import StatCard from "./StatsCard";

const PROJECT_STATUS_META = {
    Active: {
        icon: Zap,
        iconClass: "text-emerald-600",
        description: "Currently being delivered",
    },
    Planning: {
        icon: Clock,
        iconClass: "text-blue-700",
        description: "Scoping and setup",
    },
    "On Hold": {
        icon: CirclePause,
        iconClass: "text-amber-600",
        description: "Paused, work not progressing",
    },
    Completed: {
        icon: CircleCheck,
        iconClass: "text-slate-500",
        description: "Delivered and signed off",
    },
    Cancelled: {
        icon: Ban,
        iconClass: "text-red-600",
        description: "No longer proceeding",
    },
};

export default function StatsGrid({
    backlogs = [],
    projects = [],
    loading,
    error,
    onRetry,
}) {
    const total = backlogs.length;
    const unassigned = backlogs.filter((item) => !item?.sprint_id).length;
    const inProgress = backlogs.filter((item) => item?.status === "In Progress").length;
    const inReview = backlogs.filter((item) => item?.status === "In Review").length;
    const completed = backlogs.filter((item) => item?.status === "Completed").length;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;

    const projectCounts = useMemo(() => {
        const counts = new Map(PROJECT_STATUS.map((status) => [status, 0]));

        projects.forEach((project) => {
            const status = project?.status;

            if (counts.has(status)) {
                counts.set(status, counts.get(status) + 1);
            }
        });

        return counts;
    }, [projects]);

    const projectCards = useMemo(() => {
        const cards = [
            {
                key: "total",
                title: "TOTAL PROJECTS",
                value: projects.length,
                description: "Across all clients",
                icon: FolderKanban,
                iconClass: "text-slate-700",
            },
        ];

        PROJECT_STATUS.forEach((status) => {
            const count = projectCounts.get(status) || 0;
            const meta = PROJECT_STATUS_META[status];

            if (!count || !meta) return;

            cards.push({
                key: status,
                title: status.toUpperCase(),
                value: count,
                description: meta.description,
                icon: meta.icon,
                iconClass: meta.iconClass,
            });
        });

        return cards;
    }, [projects.length, projectCounts]);

    if (loading) {
        return (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="flex h-[104px] items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm"
                    >
                        <Loader size={18} className="animate-spin text-slate-400" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-5">
            {error && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="flex items-center gap-2 text-xs text-amber-800">
                            <Info size={15} />
                            {error} Some figures below may be incomplete.
                        </p>

                        <button
                            type="button"
                            onClick={onRetry}
                            className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                        >
                            <RefreshCw size={12} />
                            Retry
                        </button>
                    </div>
                </div>
            )}

            <section>
                <h2 className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    <Layers size={13} />
                    Product Backlog
                </h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="TOTAL ITEMS"
                        value={total}
                        description="Items in the selected project"
                        icon={ListTodo}
                        iconClass="text-slate-700"
                    />

                    <StatCard
                        title="IN PROGRESS"
                        value={inProgress}
                        description={
                            inReview
                                ? `${inReview} more in review`
                                : "Items actively being built"
                        }
                        icon={Play}
                        iconClass="text-blue-700"
                    />

                    <StatCard
                        title="UNASSIGNED"
                        value={unassigned}
                        description="Not yet picked up by a sprint"
                        icon={Inbox}
                        iconClass="text-slate-500"
                    />

                    <StatCard
                        title="COMPLETED"
                        value={completed}
                        description={`${completionRate}% of this project's backlog delivered`}
                        progress={completionRate}
                        icon={CircleCheck}
                        iconClass="text-emerald-600"
                    />
                </div>
            </section>

            <section>
                <h2 className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    <FolderKanban size={13} />
                    Project Status
                </h2>

                {projectCards.length > 1 ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {projectCards.map((card) => (
                            <StatCard key={card.key} {...card} />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-xs text-slate-500">
                        No projects yet. Projects you create will be summarised here by status.
                    </div>
                )}
            </section>
        </div>
    );
}
