import { useEffect, useState } from "react";
import { ClipboardList, Hash, Info, Pencil, Plus, Rocket, X } from "lucide-react";
import {
    SPRINT_PRIORITY,
    SPRINT_STATUS,
    fetchNextSprintNumber,
    fetchUnclaimedBacklog,
} from "./sprintApi";

const NAME_LIMIT = 100; // sprint.name is VARCHAR(100)

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500";

const selectClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500";

const emptyForm = {
    project_id: "",
    work_type: "",
    name: "",
    priority: "Medium",
    start_date: "",
    end_date: "",
    status: "Planned",
};

const buildInitialForm = (item) => {
    if (!item) return emptyForm;

    return {
        project_id: item.project_id || "",
        work_type: item.work_type || "",
        name: item.name || "",
        priority: item.priority || "Medium",
        start_date: item.start_date || "",
        end_date: item.end_date || "",
        status: item.status || "Planned",
    };
};

export default function SprintModal({
    onClose,
    onSubmit,
    item = null,
    projects = [],
    workTypes = [],
    submitting = false,
    error = "",
}) {
    const isEdit = Boolean(item);

    // The page mounts this modal fresh every time it opens, so seeding the
    // state on mount is enough to reset the form between opens.
    const [formData, setFormData] = useState(() => buildInitialForm(item));
    const [formError, setFormError] = useState("");

    // The sprint number is never typed. The server assigns the next free one
    // for the chosen project, and this is only a preview of what it will pick
    // so the sequence is visible before saving. The fetched value is tagged
    // with the project it belongs to so changing the project immediately reads
    // as "not loaded yet" instead of showing the previous project's number.
    const [preview, setPreview] = useState({ projectId: "", value: null });

    const hasPreview = preview.projectId === formData.project_id;

    useEffect(() => {
        if (isEdit || !formData.project_id) return;

        const projectId = formData.project_id;

        let cancelled = false;

        fetchNextSprintNumber(projectId)
            .then((value) => {
                if (!cancelled) setPreview({ projectId, value });
            })
            .catch(() => {
                // A failed preview is not worth blocking the form over: the
                // number is recomputed on save either way.
                if (!cancelled) setPreview({ projectId, value: null });
            });

        return () => {
            cancelled = true;
        };
    }, [formData.project_id, isEdit]);

    // A new sprint takes on every unassigned, unfinished backlog item of its
    // project, so the count is shown up front rather than only in the result
    // message. Tagged with the project it was fetched for, so switching project
    // reads as "not loaded yet" instead of showing the previous project's number.
    const [backlogPreview, setBacklogPreview] = useState({
        projectId: "",
        value: null,
    });

    const hasBacklogPreview = backlogPreview.projectId === formData.project_id;

    useEffect(() => {
        if (isEdit || !formData.project_id) return;

        const projectId = formData.project_id;

        let cancelled = false;

        fetchUnclaimedBacklog(projectId)
            .then((value) => {
                if (!cancelled) setBacklogPreview({ projectId, value });
            })
            .catch(() => {
                if (!cancelled) setBacklogPreview({ projectId, value: null });
            });

        return () => {
            cancelled = true;
        };
    }, [formData.project_id, isEdit]);

    const upcomingItems = hasBacklogPreview ? backlogPreview.value : null;

    const sprintNumber = isEdit
        ? item.sprint_number
        : !formData.project_id
          ? "-"
          : hasPreview
            ? (preview.value ?? "-")
            : "...";

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const validate = () => {
        if (!formData.project_id) return "Please select a project.";

        if (formData.name.trim().length > NAME_LIMIT)
            return `Name cannot exceed ${NAME_LIMIT} characters.`;

        if (formData.start_date && formData.end_date) {
            if (formData.end_date < formData.start_date) {
                return "End date cannot be before start date.";
            }
        }

        if (!formData.status) return "Please select a status.";

        if (!formData.priority) return "Please select a priority.";

        return "";
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const message = validate();

        if (message) {
            setFormError(message);

            return;
        }

        setFormError("");

        // sprint_number is left out on purpose: the server owns it.
        const payload = {
            project_id: formData.project_id,
            work_type: formData.work_type,
            name: formData.name.trim(),
            priority: formData.priority,
            start_date: formData.start_date,
            end_date: formData.end_date,
            status: formData.status,
        };

        if (isEdit) payload.id = item.id;

        onSubmit?.(payload);
    };

    const selectedProject = projects.find(
        (project) => project.id === formData.project_id,
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b bg-white px-6 py-5">
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <Rocket size={20} />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                {isEdit ? "Edit Sprint" : "Add Sprint"}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {isEdit && selectedProject
                                    ? `Updating sprint ${item.sprint_number} of ${selectedProject.name}.`
                                    : "Sprint numbers are assigned per project."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5">
                        {/* Project */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Project
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <select
                                name="project_id"
                                value={formData.project_id}
                                onChange={handleChange}
                                disabled={isEdit}
                                className={selectClass}
                            >
                                <option value="">Select a project</option>

                                {projects.map((project) => (
                                    <option key={project.id} value={project.id}>
                                        {project.name} ({project.id})
                                    </option>
                                ))}
                            </select>

                            {isEdit && (
                                <p className="mt-1.5 text-xs text-gray-400">
                                    A sprint cannot be moved to another project
                                    once created.
                                </p>
                            )}

                            {projects.length === 0 && (
                                <p className="mt-2 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                    <Info size={14} className="mt-0.5 shrink-0" />
                                    No projects exist yet. Create one from the
                                    Project managment tab first.
                                </p>
                            )}
                        </div>

                        {/* Sprint number */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Sprint Number
                            </label>

                            <div className="relative">
                                <Hash
                                    size={17}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={sprintNumber}
                                    readOnly
                                    className={`${inputClass} pl-9 font-semibold`}
                                />
                            </div>

                            <p className="mt-1.5 text-xs text-gray-400">
                                {isEdit
                                    ? "The number is the sprint's position in the project and cannot be changed."
                                    : "Assigned automatically as 1, 2, 3, ... for the selected project."}
                            </p>
                        </div>

                        {/* Backlog the sprint will pick up */}
                        {!isEdit && (
                            <div className="rounded-lg border border-blue-100 bg-blue-50/60 px-4 py-3">
                                <div className="flex items-start gap-2.5">
                                    <ClipboardList
                                        size={16}
                                        className="mt-0.5 shrink-0 text-blue-600"
                                    />

                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-blue-900">
                                            {upcomingItems === null
                                                ? "Checking the product backlog..."
                                                : `${upcomingItems} backlog item${upcomingItems === 1 ? "" : "s"} will be added`}
                                        </p>

                                        <p className="mt-1 text-xs text-blue-700">
                                            {upcomingItems === 0
                                                ? "This project has no unassigned backlog items waiting, so the sprint starts empty. New items added to the backlog will be picked up by the next sprint."
                                                : "Everything unassigned and not yet Completed for this project is moved into the sprint when it is created."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {isEdit && (
                            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                                <div className="flex items-start gap-2.5">
                                    <Info
                                        size={16}
                                        className="mt-0.5 shrink-0 text-amber-600"
                                    />

                                    <p className="text-xs text-amber-800">
                                        Setting this sprint to Completed hands
                                        any item that is not yet Completed over
                                        to the project's next Planned sprint,
                                        opening one if none is waiting.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Work type */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Focus
                            </label>

                            <select
                                name="work_type"
                                value={formData.work_type}
                                onChange={handleChange}
                                className={selectClass}
                            >
                                <option value="">
                                    No focus label
                                </option>

                                {workTypes.map((workTypeOption) => (
                                    <option
                                        key={workTypeOption.id}
                                        value={workTypeOption.id}
                                    >
                                        {workTypeOption.name}
                                    </option>
                                ))}
                            </select>

                            <p className="mt-1.5 text-xs text-gray-400">
                                Optional. A sprint holds tasks of any work
                                type, so this is only a label for what it is
                                focused on. The mix is shown on the sprint
                                itself.
                            </p>
                        </div>

                        {/* Name */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                maxLength={NAME_LIMIT}
                                placeholder="e.g. Checkout flow, Sprint 1 goals..."
                                className={inputClass}
                            />

                            <p className="mt-1.5 text-right text-xs text-gray-400">
                                {formData.name.length}/{NAME_LIMIT}
                            </p>
                        </div>

                        {/* Priority */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Priority
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className={selectClass}
                            >
                                {SPRINT_PRIORITY.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Start Date
                                </label>

                                <input
                                    type="date"
                                    name="start_date"
                                    value={formData.start_date}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    End Date
                                </label>

                                <input
                                    type="date"
                                    name="end_date"
                                    value={formData.end_date}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Status
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className={selectClass}
                            >
                                {SPRINT_STATUS.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {formError && (
                            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {formError}
                            </p>
                        )}

                        {error && (
                            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t bg-white px-6 py-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isEdit ? (
                                <Pencil size={17} />
                            ) : (
                                <Plus size={18} />
                            )}

                            {submitting
                                ? "Saving..."
                                : isEdit
                                  ? "Update Sprint"
                                  : "Add Sprint"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
