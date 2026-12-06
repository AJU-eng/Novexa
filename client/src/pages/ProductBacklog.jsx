import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import Header from "../components/backlog/Header";
import StatsCards from "../components/backlog/StatsCards";
import FilterBar from "../components/backlog/FilterBar";
import BacklogTable from "../components/backlog/Table";
import BulkSprintBar from "../components/backlog/BulkSprintBar";
import AddBacklogModal from "../components/backlog/AddBacklogModal";
import DeleteBacklogModal from "../components/backlog/DeleteBacklogModal";
import ViewTabs from "../components/backlog/ViewTabs";
import WorkTypePanel from "../components/backlog/WorkTypePanel";
import { buildLookup } from "../components/backlog/backlogUtils";

import {
    createBacklog,
    createWorkType,
    deleteBacklog,
    deleteWorkType,
    fetchBacklogs,
    fetchProjects,
    fetchWorkTypeUsage,
    fetchWorkTypes,
    messageFrom,
    moveBacklogsToSprint,
    updateBacklog,
    updateWorkType,
} from "../components/backlog/backlogApi";
import { fetchSprints } from "../components/sprint/sprintApi";

export default function ProductBacklog() {
    const [view, setView] = useState("backlog");

    const [backlogs, setBacklogs] = useState([]);
    const [visibleBacklogs, setVisibleBacklogs] = useState([]);
    const [projects, setProjects] = useState([]);
    const [workTypes, setWorkTypes] = useState([]);
    const [sprints, setSprints] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const [deleting, setDeleting] = useState(null);
    const [deletingBusy, setDeletingBusy] = useState(false);

    const [workTypeBusyId, setWorkTypeBusyId] = useState("");
    const [workTypeError, setWorkTypeError] = useState("");
    const [workTypeUsage, setWorkTypeUsage] = useState({});

    // Tasks ticked in the table, held as ids so a row can be ticked without
    // the page keeping a second copy of the backlog rows.
    const [selected, setSelected] = useState(() => new Set());
    const [assigning, setAssigning] = useState(false);

    // The read endpoints return raw ids for project_id and work_type, so the
    // readable labels are resolved once per load. They have to be memoised:
    // FilterBar feeds them into a filter effect, and a fresh Map on every
    // render would spin that effect in a loop.
    const projectNames = useMemo(() => buildLookup(projects), [projects]);
    const workTypeNames = useMemo(() => buildLookup(workTypes), [workTypes]);

    // The ticked rows, resolved from the loaded backlog rather than stored, so
    // the bulk bar always sees current project and title data.
    const selectedItems = useMemo(
        () => backlogs.filter((item) => selected.has(item.id)),
        [backlogs, selected],
    );

    const toggleOne = (id) => {
        if (!id) return;

        setSelected((current) => {
            const next = new Set(current);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    };

    const toggleAll = (ids) => {
        setSelected((current) => {
            const next = new Set(current);

            const everySelected =
                ids.length > 0 && ids.every((id) => next.has(id));

            ids.forEach((id) => {
                if (everySelected) {
                    next.delete(id);
                } else {
                    next.add(id);
                }
            });

            return next;
        });
    };

    const clearSelection = () => setSelected(new Set());

    // Filtering changes which rows are on screen. A selection that survives a
    // hidden row would leave the user counting items they cannot see, so the
    // selection is dropped to whatever is still visible.
    const handleFilter = (next) => {
        setSelected((current) => {
            if (current.size === 0) return current;

            const visible = new Set(next.map((item) => item.id));
            const kept = new Set(
                Array.from(current).filter((id) => visible.has(id)),
            );

            return kept.size === current.size ? current : kept;
        });

        setVisibleBacklogs(next);
    };

    // Sends the whole ticked selection to one sprint, or back to the backlog
    // when sprintId is blank. The server checks the batch as a whole, so a
    // selection that cannot be filed is rejected outright rather than partly
    // applied.
    const handleBulkAssign = async (sprintId) => {
        if (assigning || selectedItems.length === 0) return;

        setAssigning(true);

        const ids = selectedItems.map((item) => item.id);

        try {
            const response = await moveBacklogsToSprint(ids, sprintId);

            await loadBacklogs();

            clearSelection();

            toast.success(
                response?.message ||
                    `${ids.length} item(s) assigned.`,
            );
        } catch (error) {
            toast.error(
                messageFrom(
                    error,
                    "Unable to assign the selected items. Try again.",
                ),
            );
        } finally {
            setAssigning(false);
        }
    };

    const loadBacklogs = async () => {
        try {
            const data = await fetchBacklogs();

            setBacklogs(data);
            setLoadError("");
        } catch (error) {
            setBacklogs([]);
            setLoadError(messageFrom(error, "Unable to load the backlog."));
        }
    };

    const loadWorkTypes = async () => {
        try {
            const [types, usage] = await Promise.all([
                fetchWorkTypes(),
                fetchWorkTypeUsage(),
            ]);

            setWorkTypes(types);
            setWorkTypeUsage(usage);
        } catch (error) {
            toast.error(messageFrom(error, "Unable to load work types."));
        }
    };

    useEffect(() => {
        let cancelled = false;

        // Each read is settled on its own. A single failure used to reject the
        // shared Promise.all, which blanked the backlog list and left the work
        // type tab empty too, so one broken auxiliary read looked like every
        // part of the page was broken.
        const loadAll = async (settle) => {
            const results = await Promise.allSettled([
                fetchBacklogs(),
                fetchProjects(),
                fetchWorkTypes(),
                fetchWorkTypeUsage(),
                fetchSprints(),
            ]);

            return settle(results);
        };

        const load = async () => {
            await loadAll((results) => {
                if (cancelled) return;

                const [items, projectList, workTypeList, usage, sprintList] =
                    results;

                if (items.status === "fulfilled") {
                    setBacklogs(items.value);
                    setLoadError("");
                } else {
                    setBacklogs([]);
                    setLoadError(
                        messageFrom(
                            items.reason,
                            "Unable to load the backlog.",
                        ),
                    );
                }

                setProjects(
                    projectList.status === "fulfilled"
                        ? projectList.value
                        : [],
                );

                setWorkTypes(
                    workTypeList.status === "fulfilled"
                        ? workTypeList.value
                        : [],
                );

                // Loaded up front, not only after a work type write: without
                // it every type would look unused on first paint and the
                // delete guard would be open.
                setWorkTypeUsage(
                    usage.status === "fulfilled" ? usage.value : {},
                );

                // The backlog form offers the project's sprints, so the list is
                // needed here too, not just on the sprint tab.
                setSprints(
                    sprintList.status === "fulfilled" ? sprintList.value : [],
                );
            });

            if (!cancelled) setLoading(false);
        };

        load();

        return () => {
            cancelled = true;
        };
    }, []);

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
                ? await updateBacklog(values)
                : await createBacklog(values);

            await loadBacklogs();

            setFormOpen(false);
            setEditing(null);

            toast.success(
                response?.message ||
                    (isEdit
                        ? "Backlog item updated successfully"
                        : "Backlog item added successfully"),
            );
        } catch (error) {
            setSaveError(messageFrom(error, "Unable to save backlog item."));
            toast.error(messageFrom(error, "Unable to save backlog item."));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item) => {
        setDeletingBusy(true);

        try {
            const response = await deleteBacklog(item.id);

            await loadBacklogs();

            setDeleting(null);

            toast.success(
                response?.message || "Backlog item deleted successfully",
            );
        } catch (error) {
            toast.error(messageFrom(error, "Unable to delete backlog item."));
        } finally {
            setDeletingBusy(false);
        }
    };

    const handleCreateWorkType = async (name) => {
        setWorkTypeBusyId("new");
        setWorkTypeError("");

        try {
            await createWorkType(name);

            await loadWorkTypes();

            toast.success(`"${name}" added to work types`);

            return true;
        } catch (error) {
            setWorkTypeError(
                messageFrom(error, "Unable to create the work type."),
            );
            toast.error(messageFrom(error, "Unable to create the work type."));

            return false;
        } finally {
            setWorkTypeBusyId("");
        }
    };

    const handleUpdateWorkType = async (id, name) => {
        setWorkTypeBusyId(id);
        setWorkTypeError("");

        try {
            await updateWorkType(id, name);

            await loadWorkTypes();

            toast.success(`Renamed to "${name}"`);

            return true;
        } catch (error) {
            setWorkTypeError(
                messageFrom(error, "Unable to rename the work type."),
            );
            toast.error(messageFrom(error, "Unable to rename the work type."));

            return false;
        } finally {
            setWorkTypeBusyId("");
        }
    };

    const handleDeleteWorkType = async (id) => {
        setWorkTypeBusyId(id);
        setWorkTypeError("");

        try {
            const response = await deleteWorkType(id);

            await loadWorkTypes();

            toast.success(
                response?.message || "Work type deleted successfully",
            );

            return true;
        } catch (error) {
            setWorkTypeError(
                messageFrom(error, "Unable to delete the work type."),
            );
            toast.error(messageFrom(error, "Unable to delete the work type."));

            return false;
        } finally {
            setWorkTypeBusyId("");
        }
    };

    return (
        <div>
            <Header onAddBacklog={openAddModal} />

            <ViewTabs view={view} onChange={setView} />

            {view === "workTypes" ? (
                <WorkTypePanel
                    workTypes={workTypes}
                    usage={workTypeUsage}
                    loading={loading}
                    busyId={workTypeBusyId}
                    error={workTypeError}
                    onCreate={handleCreateWorkType}
                    onUpdate={handleUpdateWorkType}
                    onDelete={handleDeleteWorkType}
                />
            ) : (
                <>
                    <StatsCards backlogs={backlogs} />

                    <FilterBar
                        backlogs={backlogs}
                        projects={projects}
                        projectNames={projectNames}
                        workTypeNames={workTypeNames}
                        onFilter={handleFilter}
                    />

                    {selectedItems.length > 0 && (
                        <BulkSprintBar
                            items={selectedItems}
                            sprints={sprints}
                            projectNames={projectNames}
                            onAssign={handleBulkAssign}
                            onClear={clearSelection}
                            busy={assigning}
                        />
                    )}

                    <BacklogTable
                        backlogs={visibleBacklogs}
                        loading={loading}
                        error={loadError}
                        total={backlogs.length}
                        projectNames={projectNames}
                        workTypeNames={workTypeNames}
                        onEdit={openEditModal}
                        onDelete={setDeleting}
                        selected={selected}
                        onToggle={toggleOne}
                        onToggleAll={toggleAll}
                    />
                </>
            )}

            {formOpen && (
                <AddBacklogModal
                    onClose={closeForm}
                    onSubmit={handleSubmit}
                    onManageWorkTypes={() => {
                        setFormOpen(false);
                        setEditing(null);
                        setView("workTypes");
                    }}
                    item={editing}
                    projects={projects}
                    workTypes={workTypes}
                    sprints={sprints}
                    submitting={saving}
                    error={saveError}
                />
            )}

            {deleting && (
                <DeleteBacklogModal
                    item={deleting}
                    onClose={() => setDeleting(null)}
                    onConfirm={handleDelete}
                    submitting={deletingBusy}
                />
            )}
        </div>
    );
}
