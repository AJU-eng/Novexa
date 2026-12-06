import { useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { sortSprints } from "./tasksUtils";

const selectClass =
    "h-11 w-full appearance-none rounded-lg border bg-white px-3 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function SprintPicker({
    projects = [],
    sprints = [],
    projectNames,
    projectId = "",
    sprintId = "",
    onProjectChange,
    onSprintChange,
}) {
    // Sprints are numbered per project, so the same number appears once for each
    // project in the company. The board is therefore picked by project first and
    // then by sprint, and the sprint list narrows to match.
    const groups = useMemo(() => {
        const visible = projectId
            ? sprints.filter((sprint) => sprint.project_id === projectId)
            : sprints;

        // Grouped by project so the option list reads as "which project is this
        // sprint from" even when no project filter is set.
        const byProject = new Map();

        visible.forEach((sprint) => {
            if (!sprint?.project_id) return;

            if (!byProject.has(sprint.project_id)) {
                byProject.set(sprint.project_id, []);
            }

            byProject.get(sprint.project_id).push(sprint);
        });

        return Array.from(byProject.entries()).map(
            ([id, items]) => ({
                projectId: id,
                label: projectNames?.get(id) || id,
                sprints: sortSprints(items),
            }),
        );
    }, [sprints, projectId, projectNames]);

    const hasSprints = groups.some((group) => group.sprints.length > 0);

    return (
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:min-w-[26rem]">
            <div className="relative">
                <select
                    value={projectId}
                    onChange={(event) => onProjectChange?.(event.target.value)}
                    className={`${selectClass} ${
                        projectId
                            ? "border-blue-300 text-gray-800"
                            : "border-gray-200 text-gray-500"
                    }`}
                >
                    <option value="">All projects</option>

                    {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                            {project.name}
                        </option>
                    ))}
                </select>

                <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
            </div>

            <div className="relative">
                <select
                    value={sprintId}
                    disabled={!hasSprints}
                    onChange={(event) => onSprintChange?.(event.target.value)}
                    className={`${selectClass} disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-300 ${
                        sprintId
                            ? "border-blue-300 text-gray-800"
                            : "border-gray-200 text-gray-500"
                    }`}
                >
                    <option value="">
                        {hasSprints ? "Select a sprint" : "No sprints yet"}
                    </option>

                    {groups.map((group) => (
                        <optgroup key={group.projectId} label={group.label}>
                            {group.sprints.map((sprint) => (
                                <option key={sprint.id} value={sprint.id}>
                                    Sprint {sprint.sprint_number}
                                    {sprint.name ? ` - ${sprint.name}` : ""}
                                </option>
                            ))}
                        </optgroup>
                    ))}
                </select>

                <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
            </div>
        </div>
    );
}
