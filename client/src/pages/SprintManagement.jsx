import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import Header from "../components/sprint/Header";
import StatsCards from "../components/sprint/StatsCards";
import FilterBar from "../components/sprint/FilterBar";
import SprintTable from "../components/sprint/Table";
import SprintModal from "../components/sprint/SprintModal";
import DeleteSprintModal from "../components/sprint/DeleteSprintModal";
import SprintDetailPanel from "../components/sprint/SprintDetailPanel";

import {
    createSprint,
    deleteSprint,
    fetchProjects,
    fetchSprints,
    fetchWorkTypes,
    messageFrom,
    updateSprint,
} from "../components/sprint/sprintApi";
import { fetchBacklogs } from "../components/backlog/backlogApi";
import { buildLookup } from "../components/backlog/backlogUtils";

export default function SprintManagement() {
    const [sprints, setSprints] = useState([]);
    const [visibleSprints, setVisibleSprints] = useState([]);
    const [projects, setProjects] = useState([]);
    const [workTypes, setWorkTypes] = useState([]);

    // The detail panel needs the whole backlog so it can list one sprint's
    // tasks, and so a move is reflected in both the panel and the counts
    // without a second request.
    const [backlogs, setBacklogs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const [deleting, setDeleting] = useState(null);
    const [deletingBusy, setDeletingBusy] = useState(false);

    // Only the id is held, and the sprint itself is derived from the loaded
    // list. Storing the object would mean keeping two copies in step, and a
    // panel left open across a reload could keep showing a sprint that has
    // since been deleted.
    const [viewingID, setViewingID] = useState("");

    // The read endpoints return raw ids for project_id and work_type, so the
    // readable labels are resolved once per load. They have to be memoised:
    // FilterBar feeds them into a filter effect, and a fresh Map on every
    // render would spin that effect in a loop.
    const projectNames = useMemo(() => buildLookup(projects), [projects]);
    const workTypeNames = useMemo(() => buildLookup(workTypes), [workTypes]);

    const loadSprints = async () => {
        try {
            const data = await fetchSprints();

            setSprints(data);
            setLoadError("");
        } catch (error) {
            setSprints([]);
            setLoadError(messageFrom(error, "Unable to load the sprints."));
        }
    };

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            // Settled independently, so a backlog failure cannot take the
            // sprint list down with it: the list is still worth showing even
            // when the task panel would be empty.
            const [sprintResult, projectResult, workTypeResult, backlogResult] =
                await Promise.allSettled([
                    fetchSprints(),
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
                        "Unable to load the sprints.",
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

        load()
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const viewing =
        sprints.find((item) => item.id === viewingID) || null;

    const viewingItems = useMemo(
        () => backlogs.filter((item) => item.sprint_id === viewingID),
        [backlogs, viewingID],
    );

    const openAddModal = () => {
        setEditing(null);
        setSaveError("");
        setFormOpen(true);
    };

    const openEditModal = (item) => {
        setEditing(item);
        setSaveError("");
        setFormOpen(true);
    };

    const closeForm = () => {
        if (saving) return;

        setFormOpen(false);
        setEditing(null);
        setSaveError("");
    };

    const handleSubmit = async (values) => {
        setSaving(true);
        setSaveError("");

        try {
            const isEdit = Boolean(editing);

            const response = isEdit
                ? await updateSprint(values)
                : await createSprint(values);

            await loadSprints();

            setFormOpen(false);
            setEditing(null);

            toast.success(
                response?.message ||
                    (isEdit
                        ? "Sprint updated successfully"
                        : "Sprint created successfully"),
            );

            // The server reports what happened to the backlog. A sprint that
            // quietly took on queued work, or quietly handed work on, is the
            // part worth repeating back after the form is gone.
            const rolledOver = Number(response?.items_rolled_over) || 0;

            if (rolledOver > 0) {
                toast.info(
                    `${rolledOver} unfinished backlog item${
                        rolledOver === 1 ? "" : "s"
                    } moved to sprint ${response?.rollover_sprint_number}${
                        response?.rollover_sprint_created
                            ? " (newly opened)"
                            : ""
                    }.`,
                );
            }
        } catch (error) {
            const message = messageFrom(
                error,
                "Unable to save the sprint.",
            );

            setSaveError(message);
            toast.error(message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item) => {
        setDeletingBusy(true);

        try {
            const response = await deleteSprint(item.id);

            await loadSprints();

            setDeleting(null);

            toast.success(
                response?.message || "Sprint deleted successfully",
            );
        } catch (error) {
            toast.error(messageFrom(error, "Unable to delete the sprint."));
        } finally {
            setDeletingBusy(false);
        }
    };

    // A move only changes which sprint an item sits in, so the item is patched
    // in place rather than refetched. The tallies are then recomputed for every
    // sprint from the patched list: a move shifts counts in both directions at
    // once, and the server's numbers are only correct on the next full reload.
    // Called from an event handler, so backlogs is the current value here.
    const handleItemMoved = (updated) => {
        if (!updated) {
            loadSprints();

            return;
        }

        const next = backlogs.map((item) =>
            item.id === updated.id ? updated : item,
        );

        setBacklogs(next);

        setSprints((current) =>
            current.map((sprint) => {
                const mine = next.filter(
                    (item) => item.sprint_id === sprint.id,
                );

                return {
                    ...sprint,
                    item_total: mine.length,
                    item_done: mine.filter(
                        (item) => item.status === "Completed",
                    ).length,
                };
            }),
        );
    };

    // Stable so the FilterBar filter effect does not re-run every render.
    const handleFilter = useCallback((next) => setVisibleSprints(next), []);

    return (
        <div>
            <Header onAddSprint={openAddModal} />

            <StatsCards sprints={sprints} />

            <FilterBar
                sprints={sprints}
                projects={projects}
                projectNames={projectNames}
                workTypeNames={workTypeNames}
                onFilter={handleFilter}
            />

            <SprintTable
                sprints={visibleSprints}
                loading={loading}
                error={loadError}
                total={sprints.length}
                projectNames={projectNames}
                workTypeNames={workTypeNames}
                onEdit={openEditModal}
                onDelete={setDeleting}
                onView={(item) => setViewingID(item.id)}
            />

            {formOpen && (
                <SprintModal
                    onClose={closeForm}
                    onSubmit={handleSubmit}
                    item={editing}
                    projects={projects}
                    workTypes={workTypes}
                    submitting={saving}
                    error={saveError}
                />
            )}

            {deleting && (
                <DeleteSprintModal
                    item={deleting}
                    projectName={projectNames.get(deleting.project_id)}
                    onClose={() => {
                        if (!deletingBusy) setDeleting(null);
                    }}
                    onConfirm={handleDelete}
                    submitting={deletingBusy}
                />
            )}

            {viewing && (
                <SprintDetailPanel
                    key={viewing.id}
                    sprint={viewing}
                    items={viewingItems}
                    sprints={sprints}
                    workTypeNames={workTypeNames}
                    onClose={() => setViewingID("")}
                    onItemsChanged={handleItemMoved}
                />
            )}
        </div>
    );
}
