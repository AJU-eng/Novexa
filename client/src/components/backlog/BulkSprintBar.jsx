import { useMemo, useState } from "react";
import { ArrowRightLeft, Loader2, X } from "lucide-react";

const selectClass =
    "h-9 appearance-none rounded-lg border border-gray-200 bg-white px-3 pr-8 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

// Appears once tasks are ticked in the backlog.
//
// A sprint can only hold its own project's work, so the project is read off the
// selection rather than asked for. A selection spanning more than one project
// cannot be filed anywhere, and saying so up front is better than letting the
// server reject the batch.
//
// Completed sprints are left out: a closed sprint has already handed its
// unfinished work on, so anything added now would be stranded.
export default function BulkSprintBar({
    items = [],
    sprints = [],
    projectNames,
    onAssign,
    onClear,
    busy = false,
}) {
    const [sprintID, setSprintID] = useState("");

    const projectIDs = useMemo(
        () => Array.from(new Set(items.map((item) => item.project_id))),
        [items],
    );

    // A single project is the only case that can actually be filed, so it is
    // used without the user having to pick it.
    const projectID = projectIDs.length === 1 ? projectIDs[0] : "";

    const targetSprints = useMemo(
        () =>
            (sprints || [])
                .filter(
                    (sprint) =>
                        sprint.project_id === projectID &&
                        sprint.status !== "Completed",
                )
                .sort((a, b) => a.sprint_number - b.sprint_number),
        [sprints, projectID],
    );

    const handleAssign = async () => {
        if (busy) return;

        await onAssign?.(sprintID);

        setSprintID("");
    };

    return (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
            <span className="flex items-center gap-2 text-sm font-medium text-blue-900">
                <ArrowRightLeft size={16} />
                {items.length} selected
            </span>

            {projectID ? (
                <>
                    <span className="text-sm text-blue-700">
                        {projectNames?.get(projectID) || projectID}
                    </span>

                    <select
                        value={sprintID}
                        onChange={(event) =>
                            setSprintID(event.target.value)
                        }
                        className={selectClass}
                    >
                        <option value="">Back to backlog</option>

                        {targetSprints.map((sprint) => (
                            <option key={sprint.id} value={sprint.id}>
                                Sprint {sprint.sprint_number}
                                {sprint.name ? ` - ${sprint.name}` : ""}
                            </option>
                        ))}
                    </select>
                </>
            ) : (
                <p className="text-sm text-amber-700">
                    This selection spans {projectIDs.length} projects. A sprint
                    can only hold its own project&apos;s work, so narrow the
                    selection to one project first.
                </p>
            )}

            <button
                type="button"
                onClick={handleAssign}
                disabled={!projectID || busy}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {busy && <Loader2 size={15} className="animate-spin" />}
                Assign
            </button>

            <button
                type="button"
                onClick={onClear}
                disabled={busy}
                title="Clear the selection"
                className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200 text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <X size={16} />
            </button>
        </div>
    );
}
