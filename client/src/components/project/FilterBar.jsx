import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { isOverdue } from "./projectUtils";

export default function FilterBar({ projects = [], onFilter }) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [onlyOverdue, setOnlyOverdue] = useState(false);

    const statuses = useMemo(
        () =>
            [...new Set(projects.map((project) => project?.status))]
                .filter(Boolean)
                .sort(),
        [projects],
    );

    const priorities = useMemo(
        () =>
            [...new Set(projects.map((project) => project?.priority))]
                .filter(Boolean)
                .sort(),
        [projects],
    );

    const filteredProjects = useMemo(() => {
        const query = search.toLowerCase().trim();

        return projects.filter((project) => {
            const matchesSearch =
                !query ||
                project?.name?.toLowerCase().includes(query) ||
                project?.id?.toLowerCase().includes(query) ||
                project?.client_id?.toLowerCase().includes(query) ||
                (Array.isArray(project?.employees) &&
                    project.employees.some((member) =>
                        member?.toLowerCase().includes(query),
                    ));

            const matchesStatus = !status || project?.status === status;

            const matchesPriority =
                !priority || project?.priority === priority;

            const matchesOverdue = !onlyOverdue || isOverdue(project);

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesOverdue
            );
        });
    }, [projects, search, status, priority, onlyOverdue]);

    useEffect(() => {
        onFilter?.(filteredProjects);
    }, [filteredProjects, onFilter]);

    const clearFilters = () => {        setSearch("");
        setStatus("");
        setPriority("");
        setOnlyOverdue(false);
    };

    const hasFilters = search || status || priority || onlyOverdue;

    return (
        <div className="mt-5 w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Search */}
                <div className="relative w-full lg:max-w-md">
                    <Search
                        size={19}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Search projects, clients or team..."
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
                    options={priorities}
                />

                <button
                    type="button"
                    onClick={() => setOnlyOverdue(!onlyOverdue)}
                    className={`h-11 rounded-lg border text-sm font-medium transition ${
                        onlyOverdue
                            ? "border-red-300 bg-red-50 text-red-700"
                            : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                >
                    {onlyOverdue ? "Overdue only ✓" : "Overdue only"}
                </button>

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
                        {filteredProjects.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-gray-800">
                        {projects.length}
                    </span>{" "}
                    projects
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

function FilterSelect({ value, onChange, placeholder, options }) {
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

                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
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
