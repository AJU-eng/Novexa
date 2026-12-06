import { useState } from "react";
import {
    ClipboardList,
    Info,
    Pencil,
    Plus,
    Tag,
    X,
} from "lucide-react";
import { BACKLOG_STATUS } from "./backlogApi";

const TITLE_LIMIT = 200;

const emptyForm = {
    project_id: "",
    work_type: "",
    sprint_id: "",
    title: "",
    status: "Pending",
};

const buildInitialForm = (item) => {
    if (!item) return emptyForm;

    return {
        project_id: item.project_id || "",
        work_type: item.work_type || "",
        sprint_id: item.sprint_id || "",
        title: item.title || "",
        status: item.status || "Pending",
    };
};

// Opened from inside a sprint, the project and the sprint are already decided:
// the caller is adding a task to that one sprint, so the form shows them
// rather than offering a choice that could file the task somewhere else.
const buildScopedForm = (item, fixedProjectId, fixedSprintId) => {
    const base = item ? buildInitialForm(item) : { ...emptyForm };

    return {
        ...base,
        project_id: fixedProjectId || base.project_id,
        sprint_id: fixedSprintId || base.sprint_id,
    };
};

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const selectClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function AddBacklogModal({
    onClose,
    onSubmit,
    onManageWorkTypes,
    item = null,
    projects = [],
    workTypes = [],
    sprints = [],
    submitting = false,
    error = "",
    fixedProjectId = "",
    fixedSprintId = "",
    heading = "",
    subheading = "",
}) {
    const isEdit = Boolean(item);
    const scopedToSprint = Boolean(fixedSprintId);

    // The page mounts this modal fresh every time it opens, so seeding the
    // state on mount is enough to reset the form between opens.
    const [formData, setFormData] = useState(() =>
        buildScopedForm(item, fixedProjectId, fixedSprintId),
    );
    const [formError, setFormError] = useState("");

    // work_type is a NOT NULL foreign key, so fall back to the first option
    // while nothing is chosen. Deriving it keeps the form working when the
    // options arrive after the modal opens.
    const workType = formData.work_type || workTypes[0]?.id || "";

    // Only sprints of the chosen project can hold the item, since a sprint
    // claims from its own project's pool. Changing project clears a pick that
    // no longer belongs, rather than silently saving a cross project link.
    const projectSprints = sprints.filter(
        (sprint) => sprint.project_id === formData.project_id,
    );

    // A scoped form takes the caller's sprint as is: it is not necessarily in
    // the list passed in, and it must not be second guessed.
    const sprintId = fixedSprintId
        ? fixedSprintId
        : projectSprints.some((sprint) => sprint.id === formData.sprint_id)
          ? formData.sprint_id
          : "";

    const handleChange = (event) => {
        const { name, value } = event.target;

        if (name === "project_id" && value !== formData.project_id) {
            setFormData((prev) => ({ ...prev, project_id: value, sprint_id: "" }));

            return;
        }

        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const validate = () => {
        if (!formData.project_id) return "Please select a project.";

        if (!workType) return "Please select a work type.";

        if (!formData.title.trim())
            return "Backlog item title is required.";

        if (formData.title.trim().length > TITLE_LIMIT)
            return `Title cannot exceed ${TITLE_LIMIT} characters.`;

        if (!formData.status) return "Please select a status.";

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

        const payload = {
            project_id: fixedProjectId || formData.project_id,
            work_type: workType,
            sprint_id: sprintId,
            title: formData.title.trim(),
            status: formData.status,
        };

        if (isEdit) payload.id = item.id;

        onSubmit?.(payload);
    };

    const selectedProject = projects.find(
        (project) =>
            project.id === (fixedProjectId || formData.project_id),
    );

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b bg-white px-6 py-5">
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <ClipboardList size={20} />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                {heading ||
                                    (isEdit
                                        ? "Edit Backlog Item"
                                        : "Add Backlog Item")}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {subheading ||
                                    (isEdit && selectedProject
                                        ? `Updating an item on ${selectedProject.name}.`
                                        : "Queue work that is waiting to be planned.")}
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
                        {/* Project. Fixed when the form is opened from inside a
                            sprint, since the sprint already decides it. */}
                        {!fixedProjectId ? (
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Project
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <select
                                    name="project_id"
                                    value={formData.project_id}
                                    onChange={handleChange}
                                    className={selectClass}
                                >
                                    <option value="">
                                        Select a project
                                    </option>

                                    {projects.map((project) => (
                                        <option
                                            key={project.id}
                                            value={project.id}
                                        >
                                            {project.name} ({project.id})
                                        </option>
                                    ))}
                                </select>

                                {projects.length === 0 && (
                                    <p className="mt-2 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                        <Info
                                            size={14}
                                            className="mt-0.5 shrink-0"
                                        />
                                        No projects exist yet. Create one from
                                        the Project managment tab first.
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div>
                                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Project
                                </span>

                                <p className="rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700">
                                    {selectedProject?.name ||
                                        formData.project_id}
                                </p>
                            </div>
                        )}

                        {/* Work type */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Work Type
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            {workTypes.length > 0 ? (
                                <select
                                    name="work_type"
                                    value={workType}
                                    onChange={handleChange}
                                    className={selectClass}
                                >
                                    {workTypes.map((workTypeOption) => (
                                        <option
                                            key={workTypeOption.id}
                                            value={workTypeOption.id}
                                        >
                                            {workTypeOption.name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3">
                                    <p className="flex items-start gap-2 text-xs text-amber-700">
                                        <Info
                                            size={14}
                                            className="mt-0.5 shrink-0"
                                        />
                                        Every backlog item needs a work type and
                                        none exist yet.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={onManageWorkTypes}
                                        className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-blue-600 bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-blue-700"
                                    >
                                        <Tag size={14} />
                                        Go to Work Types
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Title */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Title
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                maxLength={TITLE_LIMIT}
                                placeholder="Describe the work item..."
                                className={inputClass}
                            />

                            <p className="mt-1.5 text-right text-xs text-gray-400">
                                {formData.title.length}/{TITLE_LIMIT}
                            </p>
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
                                {BACKLOG_STATUS.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Sprint. Hidden when the form was opened from inside a
                            sprint, because there the target is already
                            decided and offering a picker would be noise. */}
                        {!scopedToSprint && (
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Sprint
                                </label>

                                <select
                                    name="sprint_id"
                                    value={sprintId}
                                    onChange={handleChange}
                                    disabled={!formData.project_id}
                                    className={selectClass}
                                >
                                    <option value="">
                                        Unassigned (next sprint picks it up)
                                    </option>

                                    {projectSprints.map((sprint) => (
                                        <option
                                            key={sprint.id}
                                            value={sprint.id}
                                        >
                                            Sprint {sprint.sprint_number}
                                            {sprint.name
                                                ? ` - ${sprint.name}`
                                                : ""}{" "}
                                            ({sprint.status})
                                        </option>
                                    ))}
                                </select>

                                {!formData.project_id ? (
                                    <p className="mt-1.5 text-xs text-gray-400">
                                        Pick a project first to see its sprints.
                                    </p>
                                ) : (
                                    <p className="mt-1.5 text-xs text-gray-400">
                                        Leave unassigned and the next sprint
                                        created for this project will take it
                                        on. When a sprint is completed,
                                        anything not yet Completed moves to
                                        the next sprint.
                                    </p>
                                )}
                            </div>
                        )}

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
                                  ? "Update Item"
                                  : scopedToSprint
                                    ? "Add Task"
                                    : "Add Item"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
