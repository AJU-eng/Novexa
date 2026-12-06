import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { SPRINT_PRIORITY, SPRINT_STATUS } from "./sprintApi";

export default function FilterBar({
    sprints = [],
    projects = [],
    projectNames,
    workTypeNames,
    onFilter,
}) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [projectId, setProjectId] = useState("");

    const statuses = useMemo(() => {
        const found = [
            ...new Set(sprints.map((item) => item?.status).filter(Boolean)),
        ];

        return [...new Set([...found, ...SPRINT_STATUS])].sort();
    }, [sprints]);

    const filteredSprints = useMemo(() => {
        const query = search.toLowerCase().trim();

        return sprints.filter((item) => {
            const workTypeName =
                workTypeNames?.get(item?.work_type)?.toLowerCase() || "";
            const projectName =
                projectNames?.get(item?.project_id)?.toLowerCase() || "";

            const matchesSearch =
                !query ||
                item?.name?.toLowerCase().includes(query) ||
                projectName.includes(query) ||
                workTypeName.includes(query) ||
                // Lets a sprint be found by its number, e.g. "3" or "sprint 3".
                String(item?.sprint_number || "") === query ||
                `sprint ${item?.sprint_number}`.includes(query);

            const matchesStatus = !status || item?.status === status;

            const matchesPriority = !priority || item?.priority === priority;

            const matchesProject =
                !projectId || item?.project_id === projectId;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesProject
            );
        });
    }, [
        sprints,
        search,
        status,
        priority,
        projectId,
        projectNames,
        workTypeNames,
    ]);

    useEffect(() => {
        onFilter?.(filteredSprints);
    }, [filteredSprints, onFilter]);

    const clearFilters = () => {
        setSearch("");
        setStatus("");
        setPriority("");
        setProjectId("");
    };

    const hasFilters = search || status || priority || projectId;

    return (
        <div className="mt-5 w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-md">
                    <Search
                        size={19}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Search sprints..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                    <SlidersHorizontal size={18} />
                    Filters
                </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <FilterSelect
                    value={status}
                    onChange={setStatus}
                    placeholder="Status"
                    options={statuses}
                />

                <FilterSelect
                    value={priority}
                    onChange={setPriority}
                    placeholder="Priority"
                    options={SPRINT_PRIORITY}
                />

                <FilterSelect
                    value={projectId}
                    onChange={setProjectId}
                    placeholder="Project"
                    options={projects.map((project) => ({
                        value: project.id,
                        label: `${project.name} (${project.id})`,
                    }))}
                />

                <button
                    type="button"
                    onClick={clearFilters}
                    disabled={!hasFilters}
                    className={`h-11 rounded-lg border text-sm font-medium transition ${
                        hasFilters
                            ? "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                            : "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-300"
                    }`}
                >
                    Clear Filters
                </button>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                <p className="text-sm text-gray-500">
                    Showing{" "}
                    <span className="font-semibold text-gray-800">
                        {filteredSprints.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-gray-800">
                        {sprints.length}
                    </span>{" "}
                    sprints
                </p>

                {hasFilters && (
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                        <X size={15} />
                        Reset
                    </button>
                )}
            </div>
        </div>
    );
}

function FilterSelect({ value, onChange, placeholder, options = [] }) {
    const normalised = options.map((option) =>
        typeof option === "string"
            ? { value: option, label: option }
            : option,
    );

    return (
        <div className="relative">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={`h-11 w-full appearance-none rounded-lg border bg-white px-3 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                    value
                        ? "border-blue-300 text-gray-800"
                        : "border-gray-200 text-gray-500"
                }`}
            >
                <option value="">{placeholder}</option>

                {normalised.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            <ChevronDown
                size={17}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
        </div>
    );
}
