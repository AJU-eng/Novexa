import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
} from "lucide-react";

export default function LeadFilter({ leads = [], onFilter }) {
  const [search, setSearch] = useState("");
  const [institutionType, setInstitutionType] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");

  // Generate filter options dynamically from data
  const institutionTypes = useMemo(() => {
    return [...new Set(leads.map((lead) => lead.institutionType))]
      .filter(Boolean)
      .sort();
  }, [leads]);

  const statuses = useMemo(() => {
    return [...new Set(leads.map((lead) => lead.status))]
      .filter(Boolean)
      .sort();
  }, [leads]);

  const sources = useMemo(() => {
    return [...new Set(leads.map((lead) => lead.source))]
      .filter(Boolean)
      .sort();
  }, [leads]);

  // Filter leads
  const filteredLeads = useMemo(() => {
    const query = search.toLowerCase().trim();

    return leads.filter((lead) => {
      const matchesSearch =
        !query ||
        lead.name?.toLowerCase().includes(query) ||
        lead.email?.toLowerCase().includes(query) ||
        lead.phone_number?.toLowerCase().includes(query) ||
        lead.institution?.toLowerCase().includes(query);

      const matchesInstitutionType =
        !institutionType ||
        lead.institutionType === institutionType;

      const matchesStatus =
        !status ||
        lead.status === status;

      const matchesSource =
        !source ||
        lead.source === source;

      return (
        matchesSearch &&
        matchesInstitutionType &&
        matchesStatus &&
        matchesSource
      );
    });
  }, [leads, search, institutionType, status, source]);

  // Send filtered data to parent
  useMemo(() => {
    onFilter?.(filteredLeads);
  }, [filteredLeads, onFilter]);

  const clearFilters = () => {
    setSearch("");
    setInstitutionType("");
    setStatus("");
    setSource("");
  };

  const hasFilters =
    search || institutionType || status || source;

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

      {/* Top section */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        {/* Search */}
        <div className="relative w-full lg:max-w-md">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter heading */}
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <SlidersHorizontal size={18} />
          Filters
        </div>
      </div>

      {/* Filters */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

        {/* Institution Type */}
        <FilterSelect
          value={institutionType}
          onChange={setInstitutionType}
          placeholder="Institution Type"
          options={institutionTypes}
        />

        {/* Status */}
        <FilterSelect
          value={status}
          onChange={setStatus}
          placeholder="Status"
          options={statuses}
        />

        {/* Source */}
        <FilterSelect
          value={source}
          onChange={setSource}
          placeholder="Source"
          options={sources}
        />

        {/* Clear */}
        <button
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

      {/* Bottom info */}
      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-gray-800">
            {filteredLeads.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-gray-800">
            {leads.length}
          </span>{" "}
          leads
        </p>

        {hasFilters && (
          <button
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

/* Reusable select */

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}) {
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