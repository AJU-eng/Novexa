import { CalendarDays, Layers, TrendingUp, TriangleAlert } from "lucide-react";
import { daysLeft, isOverdue } from "../../project/projectUtils";

const statusTone = {
    Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Planning: "border-blue-200 bg-blue-50 text-blue-700",
    "On Hold": "border-amber-200 bg-amber-50 text-amber-700",
    Completed: "border-slate-200 bg-slate-100 text-slate-600",
    Cancelled: "border-red-200 bg-red-50 text-red-700",
};

export default function ProjectHeader({
    projects = [],
    project,
    client,
    currentSprint,
    sprintCount = 0,
    selectedProjectId,
    onSelectProject,
}) {
    if (!project) {
        return (
            <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
                <h1 className="text-sm font-bold text-slate-950">No project selected</h1>

                <p className="mt-1 text-xs text-slate-500">
                    Projects will appear here once one has been created.
                </p>
            </section>
        );
    }

    const progress = Number(project.progress);
    const hasProgress = Number.isFinite(progress) && progress > 0;
    const overdue = isOverdue(project);
    const remaining = daysLeft(project.expectedDead_line);

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-blue-700">
                            {client?.institution || client?.name || "No client linked"}
                        </span>

                        <span className="text-slate-300">•</span>

                        <span className="text-slate-500">
                            Project:
                            <span className="ml-1 font-semibold text-slate-800">
                                {project.id}
                            </span>
                        </span>
                    </div>

                    {client?.name && (
                        <div className="mb-2 text-xs text-slate-500">
                            Client contact:{" "}
                            <span className="font-medium text-slate-700">{client.name}</span>
                        </div>
                    )}

                    <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                        {project.name}
                    </h1>

                    {project.description && (
                        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                            {project.description}
                        </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge
                            text={`Status: ${project.status || "Unknown"}`}
                            className={
                                statusTone[project.status] ||
                                "border-slate-200 bg-slate-50 text-slate-600"
                            }
                        />

                        {project.priority && (
                            <Badge text={`Priority: ${project.priority}`} />
                        )}

                        {currentSprint ? (
                            <Badge
                                text={`Sprint ${currentSprint.sprint_number} (${currentSprint.status})`}
                            />
                        ) : (
                            <Badge text="No sprints yet" />
                        )}

                        <Badge
                            text={`${sprintCount} sprint${sprintCount === 1 ? "" : "s"}`}
                        />

                        {project.expectedDead_line && (
                            <Badge
                                text={`Target: ${
                                    remaining !== null && remaining >= 0
                                        ? `${remaining}d left`
                                        : "Target passed"
                                }`}
                            />
                        )}
                    </div>

                    {hasProgress && (
                        <div className="mt-4 max-w-md">
                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="flex items-center gap-1">
                                    <TrendingUp size={12} />
                                    Overall progress
                                </span>
                                <span className="font-semibold text-slate-700">
                                    {progress}%
                                </span>
                            </div>

                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-emerald-600"
                                    style={{ width: `${Math.min(progress, 100)}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex shrink-0 flex-col gap-2">
                    <label
                        className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400"
                        htmlFor="clientPortalProject"
                    >
                        <Layers size={13} />
                        Project
                    </label>

                    <select
                        id="clientPortalProject"
                        value={selectedProjectId}
                        onChange={(event) => onSelectProject?.(event.target.value)}
                        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:border-blue-500 focus:outline-none"
                    >
                        {projects.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.name} ({item.status})
                            </option>
                        ))}
                    </select>

                    {overdue && (
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-red-600">
                            <TriangleAlert size={13} />
                            Past its expected deadline
                        </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        {project.start_date && (
                            <span className="flex items-center gap-1">
                                <CalendarDays size={12} />
                                Started {project.start_date}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

function Badge({ text, className = "border-slate-200 bg-slate-50 text-slate-500" }) {
    return (
        <span
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${className}`}
        >
            {text}
        </span>
    );
}
