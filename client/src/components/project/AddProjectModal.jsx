import { useMemo, useState } from "react";
import {
    X,
    Plus,
    Pencil,
    CalendarDays,
    Users,
    BriefcaseBusiness,
    Info,
} from "lucide-react";
import { PROJECT_PRIORITY, PROJECT_STATUS } from "./projectApi";
import { initials } from "./projectUtils";

const emptyForm = {
    name: "",
    description: "",
    client_id: "",
    start_date: "",
    expectedDead_line: "",
    actual_completion: "",
    status: "Planning",
    budget: "",
    priority: "Medium",
    progress: "0",
    employees: [],
};

const toDateInput = (value) => {
    if (!value) return "";

    if (typeof value === "string") {
        return value.length >= 10 ? value.slice(0, 10) : value;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const buildInitialForm = (project) => {
    if (!project) return emptyForm;

    return {
        name: project.name || "",
        description: project.description || "",
        client_id: project.client_id || "",
        start_date: toDateInput(project.start_date),
        expectedDead_line: toDateInput(project.expectedDead_line),
        actual_completion: toDateInput(project.actual_completion),
        status: project.status || "Planning",
        budget: project.budget ?? "",
        priority: project.priority || "Medium",
        progress: project.progress ?? "0",
        // readProject returns member first names, not employee ids, and
        // updateProject never writes project_members, so the team stays
        // read-only here. It is edited from the project's Team action.
        employees: [],
    };
};

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const selectClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const AddProject = ({
    onClose,
    onSubmit,
    project = null,
    clients = [],
    employees = [],
    submitting = false,
    error = "",
}) => {
    const isEdit = Boolean(project);

    // The page mounts this modal fresh every time it opens, so seeding the
    // state on mount is enough to reset the form between opens.
    const [formData, setFormData] = useState(() =>
        buildInitialForm(project),
    );
    const [employeeSearch, setEmployeeSearch] = useState("");
    const [formError, setFormError] = useState("");

    const currentTeam = Array.isArray(project?.employees)
        ? project.employees
        : [];

    const availableEmployees = useMemo(() => {
        const query = employeeSearch.toLowerCase().trim();

        const pool = employees.filter(
            (employee) =>
                !formData.employees.some(
                    (selected) => selected === employee.id,
                ),
        );

        if (!query) return pool;

        return pool.filter(
            (employee) =>
                employee.name?.toLowerCase().includes(query) ||
                employee.id?.toLowerCase().includes(query),
        );
    }, [employees, employeeSearch, formData.employees]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const addEmployee = (employeeId) => {
        setFormData((prev) => ({
            ...prev,
            employees: [...prev.employees, employeeId],
        }));

        setEmployeeSearch("");
    };

    const removeEmployee = (employeeId) => {
        setFormData((prev) => ({
            ...prev,
            employees: prev.employees.filter((id) => id !== employeeId),
        }));
    };

    const employeeName = (employeeId) =>
        employees.find((employee) => employee.id === employeeId)?.name ||
        employeeId;

    const validate = () => {
        if (!formData.name.trim())
            return "Project name is required.";

        if (!formData.client_id) return "Please select a client.";

        if (!formData.start_date) return "Start date is required.";

        const progress = Number(formData.progress);

        if (!Number.isFinite(progress) || progress < 0 || progress > 100)
            return "Progress must be between 0 and 100.";

        const budget = formData.budget === "" ? 0 : Number(formData.budget);

        if (!Number.isFinite(budget) || budget < 0)
            return "Budget cannot be negative.";

        if (
            formData.expectedDead_line &&
            formData.start_date &&
            formData.expectedDead_line < formData.start_date
        )
            return "Expected deadline cannot be before the start date.";

        return "";
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const message = validate();

        if (message) {
            setFormError(message);
            return;
        }

        setFormError("");

        const payload = {
            name: formData.name.trim(),
            description: formData.description.trim(),
            client_id: formData.client_id,
            start_date: formData.start_date,
            expectedDead_line: formData.expectedDead_line,
            actual_completion: formData.actual_completion,
            status: formData.status,
            budget:
                formData.budget === "" ? "0" : String(Number(formData.budget)),
            priority: formData.priority,
            progress: String(
                formData.progress === ""
                    ? 0
                    : Number(formData.progress) || 0,
            ),
            employees: formData.employees,
        };

        if (isEdit) payload.id = project.id;

        onSubmit?.(payload);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-5">
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <BriefcaseBusiness size={20} />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                {isEdit ? "Edit Project" : "Add Project"}
                            </h2>

                            <p className="text-sm text-gray-500">
                                {isEdit
                                    ? "Update project details and team."
                                    : "Create a new project and assign your team."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-8 p-6">
                        {(error || formError) && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error || formError}
                            </div>
                        )}

                        {isEdit && (
                            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                <Info size={16} className="mt-0.5 shrink-0" />
                                <p>
                                    readProject only returns id, name, client,
                                    dates, status and priority. Description,
                                    budget, progress and actual completion
                                    are not loaded, so re-enter them to avoid
                                    overwriting the stored values.
                                </p>
                            </div>
                        )}

                        {/* Project Information */}
                        <section>
                            <div className="mb-4">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Project Information
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Basic information about the project.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                {/* Project Name */}
                                <div className="md:col-span-2">
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Project Name
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter project name"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                {/* Description */}
                                <div className="md:col-span-2">
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows={4}
                                        placeholder="Describe the project..."
                                        className={`${inputClass} resize-none`}
                                    />
                                </div>

                                {/* Client */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Client
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <select
                                        name="client_id"
                                        value={formData.client_id}
                                        onChange={handleChange}
                                        required
                                        className={selectClass}
                                    >
                                        <option value="">
                                            {clients.length
                                                ? "Select client"
                                                : "No clients available"}
                                        </option>

                                        {clients.map((client) => (
                                            <option
                                                key={client.id}
                                                value={client.id}
                                            >
                                                {client.institution
                                                    ? `${client.institution} — ${client.name}`
                                                    : client.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Priority */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Priority
                                    </label>

                                    <select
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleChange}
                                        className={selectClass}
                                    >
                                        {PROJECT_PRIORITY.map((priority) => (
                                            <option
                                                key={priority}
                                                value={priority}
                                            >
                                                {priority}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </section>

                        {/* Schedule */}
                        <section className="border-t pt-7">
                            <div className="mb-4 flex items-center gap-2">
                                <CalendarDays
                                    size={18}
                                    className="text-blue-600"
                                />

                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Project Schedule
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Define the project timeline.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                                {/* Start Date */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Start Date
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        type="date"
                                        name="start_date"
                                        value={formData.start_date}
                                        onChange={handleChange}
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                {/* Expected Deadline */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Expected Deadline
                                    </label>

                                    <input
                                        type="date"
                                        name="expectedDead_line"
                                        value={formData.expectedDead_line}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                </div>

                                {/* Actual Completion */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Actual Completion
                                    </label>

                                    <input
                                        type="date"
                                        name="actual_completion"
                                        value={formData.actual_completion}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Status & Budget */}
                        <section className="border-t pt-7">
                            <div className="mb-4">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Project Status
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Set the current state and financial details.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                                {/* Status */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Status
                                    </label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className={selectClass}
                                    >
                                        {PROJECT_STATUS.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Budget */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Budget
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                                            ₹
                                        </span>

                                        <input
                                            type="number"
                                            name="budget"
                                            value={formData.budget}
                                            onChange={handleChange}
                                            min="0"
                                            placeholder="0"
                                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-8 pr-3.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>
                                </div>

                                {/* Progress */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Progress
                                    </label>

                                    <div className="relative">
                                        <input
                                            type="number"
                                            name="progress"
                                            value={formData.progress}
                                            onChange={handleChange}
                                            min="0"
                                            max="100"
                                            placeholder="0"
                                            className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />

                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                                            %
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Team */}
                        <section className="border-t pt-7">
                            <div className="mb-4 flex items-center gap-2">
                                <Users
                                    size={18}
                                    className="text-blue-600"
                                />

                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Project Team
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {isEdit
                                            ? "The team is managed from the project's Team action."
                                            : "Members are attached to the project on save."}
                                    </p>
                                </div>
                            </div>

                            {isEdit ? (
                                currentTeam.length === 0 ? (
                                    <p className="rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
                                        No members assigned to this project.
                                    </p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {currentTeam.map((member) => (
                                            <span
                                                key={member}
                                                className="inline-flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-3 text-sm text-slate-700"
                                            >
                                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-600 text-[10px] font-semibold text-white">
                                                    {initials(member)}
                                                </span>

                                                {member}
                                            </span>
                                        ))}
                                    </div>
                                )
                            ) : (
                                <>
                                    {formData.employees.length > 0 && (
                                        <div className="mb-4 flex flex-wrap gap-2">
                                            {formData.employees.map(
                                                (employeeId) => (
                                                    <span
                                                        key={employeeId}
                                                        className="inline-flex items-center gap-2 rounded-full bg-blue-50 py-1 pl-1 pr-2.5 text-sm text-blue-700"
                                                    >
                                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold text-white">
                                                            {initials(
                                                                employeeName(
                                                                    employeeId,
                                                                ),
                                                            )}
                                                        </span>

                                                        {employeeName(
                                                            employeeId,
                                                        )}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeEmployee(
                                                                    employeeId,
                                                                )
                                                            }
                                                            className="rounded-full p-0.5 text-blue-400 transition hover:bg-blue-100 hover:text-blue-700"
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    </span>
                                                ),
                                            )}
                                        </div>
                                    )}

                                    <input
                                        type="text"
                                        value={employeeSearch}
                                        onChange={(e) =>
                                            setEmployeeSearch(e.target.value)
                                        }
                                        placeholder="Search employees by name or id..."
                                        className={inputClass}
                                    />

                                    <div className="mt-3 max-h-44 overflow-y-auto rounded-lg border border-gray-200">
                                        {availableEmployees.length === 0 ? (
                                            <p className="px-4 py-6 text-center text-sm text-gray-500">
                                                {employees.length
                                                    ? "No matching employees left."
                                                    : "No employees available."}
                                            </p>
                                        ) : (
                                            availableEmployees.map(
                                                (employee) => (
                                                    <button
                                                        key={employee.id}
                                                        type="button"
                                                        onClick={() =>
                                                            addEmployee(
                                                                employee.id,
                                                            )
                                                        }
                                                        className="flex w-full items-center justify-between gap-3 border-b border-gray-100 px-4 py-2.5 text-left transition last:border-b-0 hover:bg-slate-50"
                                                    >
                                                        <span className="flex items-center gap-3">
                                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                                                                {initials(
                                                                    employee.name,
                                                                )}
                                                            </span>

                                                            <span className="text-sm text-slate-700">
                                                                {employee.name}
                                                            </span>
                                                        </span>

                                                        <span className="text-xs text-slate-400">
                                                            {employee.id}
                                                        </span>
                                                    </button>
                                                ),
                                            )
                                        )}
                                    </div>
                                </>
                            )}
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t bg-white px-6 py-4">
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
                                  ? "Update Project"
                                  : "Create Project"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProject;
