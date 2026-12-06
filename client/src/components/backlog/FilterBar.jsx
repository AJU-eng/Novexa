import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { BACKLOG_STATUS } from "./backlogApi";

// Sentinel for "no sprint has picked this up yet", kept out of the real id
// space so it can never collide with a sprint id.
const UNASSIGNED = "__unassigned__";

export default function FilterBar({
    backlogs = [],
    projects = [],
    projectNames,
    workTypeNames,
    onFilter,
}) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [projectId, setProjectId] = useState("");
    const [sprintFilter, setSprintFilter] = useState("");

    const statuses = useMemo(() => {
        const found = [
            ...new Set(backlogs.map((item) => item?.status).filter(Boolean)),
        ].sort();

        // Newly created rows always carry a known status, but keep the full
        // set reachable so a filter can be reset without reloading.
        return [...new Set([...found, ...BACKLOG_STATUS])].sort();
    }, [backlogs]);

    // Sprint options come from the loaded rows rather than a separate list, so
    // the filter can only ever offer sprints that actually hold backlog. The
    // numbers repeat across projects, so the project is part of the label.
    const sprintOptions = useMemo(() => {
        const seen = new Map();

        backlogs.forEach((item) => {
            if (!item?.sprint_id) return;

            const projectName =
                projectNames?.get(item?.project_id) || item?.project_id || "";

            if (!seen.has(item.sprint_id)) {
                seen.set(item.sprint_id, {
                    value: item.sprint_id,
                    label: `Sprint ${item.sprint_number} - ${projectName}`,
                });
            }
        });

        return [...seen.values()].sort((a, b) =>
            a.label.localeCompare(b.label, undefined, { numeric: true }),
        );
    }, [backlogs, projectNames]);

    const filteredBacklogs = useMemo(() => {
        const query = search.toLowerCase().trim();

        return backlogs.filter((item) => {
            const workTypeName =
                workTypeNames?.get(item?.work_type)?.toLowerCase() || "";
            const projectName =
                projectNames?.get(item?.project_id)?.toLowerCase() || "";

            const matchesSearch =
                !query ||
                item?.title?.toLowerCase().includes(query) ||
                item?.project_id?.toLowerCase().includes(query) ||
                workTypeName.includes(query) ||
                projectName.includes(query);

            const matchesStatus = !status || item?.status === status;

            const matchesProject =
                !projectId || item?.project_id === projectId;

            // "unassigned" is a real bucket worth reaching, so the backlog that
            // no sprint has picked up yet stays visible.
            const matchesSprint =
                !sprintFilter ||
                (sprintFilter === UNASSIGNED
                    ? !item?.sprint_id
                    : item?.sprint_id === sprintFilter);

            return (
                matchesSearch &&
                matchesStatus &&
                matchesProject &&
                matchesSprint
            );
        });
    }, [
        backlogs,
        search,
        status,
        projectId,
        sprintFilter,
        projectNames,
        workTypeNames,
    ]);

    useEffect(() => {
        onFilter?.(filteredBacklogs);
    }, [filteredBacklogs, onFilter]);

    const clearFilters = () => {
        setSearch("");
        setStatus("");
        setProjectId("");
        setSprintFilter("");
    };

    const hasFilters = search || status || projectId || sprintFilter;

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
                        placeholder="Search backlog items..."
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

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <FilterSelect
                    value={status}
                    onChange={setStatus}
                    placeholder="Status"
                    options={statuses}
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

                <FilterSelect
                    value={sprintFilter}
                    onChange={setSprintFilter}
                    placeholder="Sprint"
                    options={[
                        { value: UNASSIGNED, label: "Unassigned" },
                        ...sprintOptions,
                    ]}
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
                        {filteredBacklogs.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-gray-800">
                        {backlogs.length}
                    </span>{" "}
                    items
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
