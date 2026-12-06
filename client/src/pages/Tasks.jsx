import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Inbox, Loader2, Rocket, TriangleAlert, Users } from "lucide-react";

import Header from "../components/tasks/Header";
import SprintSummary from "../components/tasks/SprintSummary";
import Board from "../components/tasks/Board";
import { buildLookup } from "../components/backlog/backlogUtils";
import { preferredSprint } from "../components/tasks/tasksUtils";
import {
    fetchBacklogs,
    fetchProjects,
    fetchSprintsForEmployee,
    fetchWorkTypes,
    messageFrom,
    updateBacklogStatus,
} from "../components/tasks/tasksApi";

export default function Tasks() {
    // A board is an engineer's own work, so the sprint list is scoped to whoever
    // is signed in. The id comes from the stored session, and the login response
    // carries it as Id, the same field the layout reads Role from.
    const employeeId = useSelector(
        (state) => state.auth.user.data?.Id || "",
    );

    // The board is one sprint's tasks, so the sprint list is what the page is
    // built around: it drives the picker and, once one is chosen, which tasks
    // are on the board.
    const [sprints, setSprints] = useState([]);
    const [projects, setProjects] = useState([]);
    const [workTypes, setWorkTypes] = useState([]);

    // A card is a backlog item, and the read endpoint returns every item in the
    // company, so they are filtered down to the chosen sprint here. The backlog
    // has no assignee of its own, so a sprint's tasks belong to everyone on it:
    // the team is what makes the sprint this engineer's.
    const [backlogs, setBacklogs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [projectId, setProjectId] = useState("");

    // Only an explicit choice is held here. The sprint on screen is worked out
    // from it and the loaded list, so a sprint deleted in another tab falls back
    // on its own instead of needing an effect to put the board right.
    const [chosenSprintId, setChosenSprintId] = useState("");

    // Ids of the cards with a move in flight, so several can be dragged before
    // the first one comes back and each card shows its own spinner.
    const [moving, setMoving] = useState(() => new Set());

    // The read endpoints return raw ids for project_id and work_type, so the
    // readable labels are resolved once per load. They have to be memoised: a
    // fresh Map on every render would give the board a new cards list each time.
    const projectNames = useMemo(() => buildLookup(projects), [projects]);
    const workTypeNames = useMemo(() => buildLookup(workTypes), [workTypes]);

    // The project list is company wide, since a project's name is what labels
    // the sprint groups. Narrowed to the projects the engineer's own sprints
    // belong to, so the filter cannot offer a project that leads to an empty
    // board.
    const scopedProjects = useMemo(() => {
        const used = new Set(sprints.map((sprint) => sprint.project_id));

        return projects.filter((project) => used.has(project.id));
    }, [projects, sprints]);

    useEffect(() => {
        // Nothing can be scoped to an employee until the session says who is
        // asking, and the stored session is rehydrated, so this can run once
        // with no id and again with one. Fetching the whole sprint list in the
        // meantime and filtering on the client would be wrong twice over: it
        // shows sprints the engineer is not on, and it needs a team lookup per
        // sprint to work out which those are.
        if (!employeeId) return;

        let cancelled = false;

        const load = async () => {
            // Settled independently, so one failing read cannot take the board
            // down: a missing work type list is not worth losing the tasks over.
            const [sprintResult, projectResult, workTypeResult, backlogResult] =
                await Promise.allSettled([
                    fetchSprintsForEmployee(employeeId),
                    fetchProjects(),
                    fetchWorkTypes(),
                    fetchBacklogs(),
                ]);

            if (cancelled) return;

            if (sprintResult.status === "fulfilled") {
                setSprints(sprintResult.value);
                setLoadError("");
            } else {
                setSprints([]);
                setLoadError(
                    messageFrom(
                        sprintResult.reason,
                        "Unable to load your sprints.",
                    ),
                );
            }

            setProjects(
                projectResult.status === "fulfilled"
                    ? projectResult.value
                    : [],
            );

            setWorkTypes(
                workTypeResult.status === "fulfilled"
                    ? workTypeResult.value
                    : [],
            );

            setBacklogs(
                backlogResult.status === "fulfilled"
                    ? backlogResult.value
                    : [],
            );
        };

        load().finally(() => {
            if (!cancelled) setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [employeeId]);

    // The board opens on the sprint being worked on, falling back to the next
    // one planned. A sprint the user picked always wins, as long as it is still
    // one of the loaded sprints.
    const sprintId = useMemo(() => {
        if (
            chosenSprintId &&
            sprints.some((item) => item.id === chosenSprintId)
        ) {
            return chosenSprintId;
        }

        return preferredSprint(sprints)?.id || "";
    }, [sprints, chosenSprintId]);

    const sprint = useMemo(
        () => sprints.find((item) => item.id === sprintId) || null,
        [sprints, sprintId],
    );

    const boardItems = useMemo(
        () => backlogs.filter((item) => item.sprint_id === sprintId),
        [backlogs, sprintId],
    );

    const handleProjectChange = (value) => {
        setProjectId(value);

        // Sprint numbers only mean something inside a project, so narrowing to
        // one project can leave the open sprint behind. The choice is dropped
        // and the board falls back to the sprint worth opening in that project.
        const pool = value
            ? sprints.filter((item) => item.project_id === value)
            : sprints;

        setChosenSprintId((current) =>
            pool.some((item) => item.id === current) ? current : "",
        );
    };

    const handleMove = async (item, status) => {
        if (!item?.id || !status || moving.has(item.id)) return;

        if (item.status === status) return;

        const previous = item.status;

        setMoving((current) => new Set(current).add(item.id));

        // The card is moved before the request is sent, because a drag that
        // waits for the round trip to snap back to its old column reads as a
        // dropped drop. The server sends the row it stored, which is what
        // replaces the guess once it arrives.
        setBacklogs((current) =>
            current.map((row) =>
                row.id === item.id ? { ...row, status } : row,
            ),
        );

        try {
            const updated = await updateBacklogStatus(item.id, status);

            if (updated) {
                setBacklogs((current) =>
                    current.map((row) =>
                        row.id === item.id ? { ...row, ...updated } : row,
                    ),
                );
            }

            toast.success(`"${item.title}" moved to ${status}.`);
        } catch (error) {
            setBacklogs((current) =>
                current.map((row) =>
                    row.id === item.id
                        ? { ...row, status: previous }
                        : row,
                ),
            );

            toast.error(
                messageFrom(
                    error,
                    "Unable to move that task. Try again.",
                ),
            );
        } finally {
            setMoving((current) => {
                const next = new Set(current);

                next.delete(item.id);

                return next;
            });
        }
    };

    return (
        <div>
            <Header
                projects={scopedProjects}
                sprints={sprints}
                projectNames={projectNames}
                projectId={projectId}
                sprintId={sprintId}
                onProjectChange={handleProjectChange}
                onSprintChange={setChosenSprintId}
            />

            {sprint && <SprintSummary sprint={sprint} items={boardItems} />}

            {!employeeId ? (
                <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-24 shadow-sm">
                    <TriangleAlert size={26} className="text-slate-300" />

                    <p className="mt-3 text-sm text-slate-500">
                        This board needs to know who you are.
                    </p>

                    <p className="mt-1 max-w-sm text-center text-xs text-slate-400">
                        Your board needs to know who you are, so the sprints are
                        loaded per employee. Sign in again to pick it up.
                    </p>
                </div>
            ) : loading ? (
                <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-24 shadow-sm">
                    <Loader2
                        size={26}
                        className="animate-spin text-blue-500"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                        Loading the board...
                    </p>
                </div>
            ) : loadError ? (
                <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-24">
                    <TriangleAlert size={26} className="text-red-500" />

                    <p className="mt-3 text-sm text-red-600">{loadError}</p>
                </div>
            ) : sprints.length === 0 ? (
                <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-24 shadow-sm">
                    <Users size={26} className="text-slate-300" />

                    <p className="mt-3 text-sm text-slate-500">
                        You are not on a sprint yet.
                    </p>

                    <p className="mt-1 max-w-sm text-center text-xs text-slate-400">
                        A board shows the sprints you are involved in: the ones
                        you are on the team of, and the ones belonging to a
                        project you are on the team of. Ask your project lead
                        to add you to one.
                    </p>
                </div>
            ) : !sprint ? (
                <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-24 shadow-sm">
                    <Rocket size={26} className="text-slate-300" />

                    <p className="mt-3 text-sm text-slate-500">
                        No sprint selected.
                    </p>

                    <p className="mt-1 max-w-sm text-center text-xs text-slate-400">
                        A board is one sprint&apos;s worth of tasks. Pick one of
                        your sprints above.
                    </p>
                </div>
            ) : (
                <>
                    {/* Two things worth saying before the columns rather than
                        inside them: a closed sprint is still readable here, and
                        an empty board needs pointing at where tasks come from. */}
                    {sprint.status === "Completed" && (
                        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
                            <TriangleAlert
                                size={18}
                                className="mt-0.5 shrink-0 text-amber-500"
                            />

                            <p className="text-sm text-amber-700">
                                This sprint is closed. Its tasks can still be
                                tidied up, but nothing rolls forward from here.
                            </p>
                        </div>
                    )}

                    {boardItems.length === 0 && (
                        <div className="mt-5 flex items-start gap-3 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-4">
                            <Inbox
                                size={18}
                                className="mt-0.5 shrink-0 text-slate-300"
                            />

                            <p className="text-sm text-slate-500">
                                This sprint has no tasks yet. Assign work to it
                                from the product backlog and the cards will
                                appear here.
                            </p>
                        </div>
                    )}

                    <Board
                        items={boardItems}
                        workTypeNames={workTypeNames}
                        moving={moving}
                        onMove={handleMove}
                    />
                </>
            )}
        </div>
    );
}
