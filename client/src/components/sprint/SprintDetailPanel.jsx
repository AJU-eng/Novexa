import { useEffect, useState } from "react";
import {
    ArrowRightLeft,
    Inbox,
    Layers,
    Loader2,
    TriangleAlert,
    X,
} from "lucide-react";
import { toast } from "react-toastify";
import { moveBacklogToSprint } from "../backlog/backlogApi";
import { fetchSprintWorkTypes, messageFrom } from "./sprintApi";
import SprintTeamSection from "./SprintTeamSection";
import { formatDate, statusStyles } from "./sprintUtils";

const selectClass =
    "h-9 w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 pr-8 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function SprintDetailPanel({
    sprint,
    items = [],
    sprints = [],
    workTypeNames,
    onClose,
    onItemsChanged,
}) {
    const [counts, setCounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [breakdownError, setBreakdownError] = useState("");
    const [moving, setMoving] = useState("");

    const sprintID = sprint?.id || "";

    useEffect(() => {
        if (!sprintID) return;

        let cancelled = false;

        // Loading starts true and is only ever cleared from a callback, so
        // switching sprints remounts this panel (the parent keys it by id)
        // rather than needing a reset here.
        fetchSprintWorkTypes(sprintID)
            .then((result) => {
                if (cancelled) return;

                setCounts(result);
                setBreakdownError("");
            })
            .catch((error) => {
                if (cancelled) return;

                setCounts([]);
                setBreakdownError(
                    messageFrom(error, "Unable to load the work type mix."),
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [sprintID]);

    if (!sprint) return null;

    // A sprint can only hold tasks of its own project, so the move list is
    // limited to that project's other sprints. The blank option is how a task
    // goes back to the unassigned pool.
    //
    // Completed sprints are excluded as targets: the handover only runs on the
    // move into Completed, so a task arriving afterwards would sit there
    // forever with no way to roll forward.
    const otherSprints = sprints
        .filter(
            (item) =>
                item.project_id === sprint.project_id &&
                item.id !== sprint.id &&
                item.status !== "Completed",
        )
        .sort((a, b) => a.sprint_number - b.sprint_number);

    const isCompleted = sprint.status === "Completed";

    const done = items.filter((item) => item.status === "Completed").length;
    const percent = items.length
        ? Math.round((done / items.length) * 100)
        : 0;

    const handleMove = async (item, targetSprintID) => {
        if (item.sprint_id === (targetSprintID || "")) return;

        setMoving(item.id);

        try {
            const updated = await moveBacklogToSprint(
                item.id,
                targetSprintID,
            );

            onItemsChanged?.(updated);

            if (!targetSprintID) {
                toast.success(
                    `"${item.title}" is back in the backlog.`,
                );
            } else {
                const target = otherSprints.find(
                    (candidate) => candidate.id === targetSprintID,
                );

                toast.success(
                    `"${item.title}" moved to Sprint ${
                        target?.sprint_number ?? "?"
                    }.`,
                );
            }
        } catch (error) {
            toast.error(
                messageFrom(
                    error,
                    "Unable to move that task. Try again.",
                ),
            );
        } finally {
            setMoving("");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
            <div className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b px-6 py-5">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                                {sprint.sprint_number ?? "—"}
                            </span>

                            <h3 className="truncate text-lg font-semibold text-slate-900">
                                {sprint.name || "Untitled sprint"}
                            </h3>

                            <span
                                className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    statusStyles[sprint.status] ||
                                    "bg-gray-100 text-gray-700"
                                }`}
                            >
                                {sprint.status || "—"}
                            </span>
                        </div>

                        <p className="mt-1.5 text-xs text-slate-400">
                            {formatDate(sprint.start_date)} to{" "}
                            {formatDate(sprint.end_date)}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-md p-1.5 text-slate-400 transition hover:bg-gray-100 hover:text-slate-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                    {/* Progress */}
                    <section>
                        <div className="flex items-baseline justify-between gap-2">
                            <h4 className="text-sm font-semibold text-slate-900">
                                Progress
                            </h4>

                            <span className="text-sm text-slate-500">
                                <span className="font-semibold text-slate-800">
                                    {done}
                                </span>{" "}
                                of {items.length} done
                            </span>
                        </div>

                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-all"
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </section>

                    {/* Team */}
                    <SprintTeamSection sprint={sprint} />

                    {/* Work type mix */}
                    <section className="mt-6">
                        <h4 className="text-sm font-semibold text-slate-900">
                            Work type mix
                        </h4>

                        <p className="mt-1 text-xs text-slate-400">
                            A sprint holds tasks of any work type, so this is
                            what it is actually made of.
                        </p>

                        {loading ? (
                            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                                <Loader2
                                    size={16}
                                    className="animate-spin text-blue-500"
                                />
                                Loading...
                            </p>
                        ) : breakdownError ? (
                            <p className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                                <TriangleAlert
                                    size={15}
                                    className="mt-0.5 shrink-0"
                                />
                                {breakdownError}
                            </p>
                        ) : counts.length === 0 ? (
                            <p className="mt-3 text-sm text-slate-400">
                                No tasks in this sprint yet.
                            </p>
                        ) : (
                            <ul className="mt-3 space-y-2">
                                {counts.map((count) => (
                                    <li
                                        key={
                                            count.work_type_id ||
                                            "untyped"
                                        }
                                        className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3.5 py-2.5"
                                    >
                                        <span className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
                                            <Layers
                                                size={15}
                                                className="shrink-0 text-indigo-500"
                                            />

                                            <span className="truncate">
                                                {count.work_type_name ||
                                                    "Untyped"}
                                            </span>
                                        </span>

                                        <span className="shrink-0 text-sm text-slate-500">
                                            <span className="font-semibold text-slate-800">
                                                {count.done}
                                            </span>
                                            /{count.total} done
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {/* Tasks */}
                    <section className="mt-6">
                        <div className="flex items-center justify-between gap-3">
                            <h4 className="text-sm font-semibold text-slate-900">
                                Tasks
                            </h4>

                            <p className="text-xs text-slate-400">
                                {isCompleted
                                    ? "This sprint is closed."
                                    : "Assign work from the backlog."}
                            </p>
                        </div>

                        {items.length === 0 ? (
                            <div className="mt-3 rounded-lg border border-dashed border-gray-300 px-4 py-10 text-center">
                                <Inbox
                                    size={24}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="mt-2 text-sm text-slate-500">
                                    This sprint has no tasks.
                                </p>
                            </div>
                        ) : (
                            <ul className="mt-3 space-y-2">
                                {items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="rounded-lg border border-gray-200 px-3.5 py-3"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-slate-900">
                                                    {item.title}
                                                </p>

                                                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                                                    <span>
                                                        {workTypeNames?.get(
                                                            item.work_type,
                                                        ) ||
                                                            "Untyped"}
                                                    </span>

                                                    <span aria-hidden>
                                                        &middot;
                                                    </span>

                                                    <span>
                                                        {item.status}
                                                    </span>
                                                </p>
                                            </div>

                                            <span
                                                className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                                            >
                                                {item.status}
                                            </span>
                                        </div>

                                        <div className="mt-2.5 flex items-center gap-2">
                                            <ArrowRightLeft
                                                size={14}
                                                className="shrink-0 text-slate-400"
                                            />

                                            <div className="relative flex-1">
                                                <select
                                                    value={
                                                        item.sprint_id || ""
                                                    }
                                                    disabled={
                                                        moving === item.id
                                                    }
                                                    onChange={(event) =>
                                                        handleMove(
                                                            item,
                                                            event.target
                                                                .value,
                                                        )
                                                    }
                                                    className={selectClass}
                                                >
                                                    <option value="">
                                                        Back to backlog
                                                    </option>

                                                    {otherSprints.map(
                                                        (candidate) => (
                                                            <option
                                                                key={
                                                                    candidate.id
                                                                }
                                                                value={
                                                                    candidate.id
                                                                }
                                                            >
                                                                Sprint{" "}
                                                                {
                                                                    candidate.sprint_number
                                                                }
                                                                {candidate.name
                                                                    ? ` - ${candidate.name}`
                                                                    : ""}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            {moving === item.id && (
                                                <Loader2
                                                    size={15}
                                                    className="shrink-0 animate-spin text-blue-500"
                                                />
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
