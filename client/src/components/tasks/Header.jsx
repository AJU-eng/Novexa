import { KanbanSquare } from "lucide-react";
import SprintPicker from "./SprintPicker";

export default function Header({
    projects = [],
    sprints = [],
    projectNames,
    projectId = "",
    sprintId = "",
    onProjectChange,
    onSprintChange,
}) {
    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                    <KanbanSquare size={24} className="text-blue-600" />
                    Tasks
                </h1>

                <p className="mt-1.5 text-sm text-gray-500">
                    The work in a sprint, by the column it is sitting in. Drag a
                    card to move it along.
                </p>
            </div>

            <SprintPicker
                projects={projects}
                sprints={sprints}
                projectNames={projectNames}
                projectId={projectId}
                sprintId={sprintId}
                onProjectChange={onProjectChange}
                onSprintChange={onSprintChange}
            />
        </div>
    );
}
