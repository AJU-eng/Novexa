import {
  Search,
  Filter,
  Download,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";


export default function FilterBar({ search, setSearch, departments = [], statuses=[], selectedDepartment, setSelectedDepartment, selectedStatus, setSelectedStatus }) {



  return (
    <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">

        {/* Search */}
        <div className="relative min-w-[260px] flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={((e) => setSearch(e.target.value))}
            placeholder="Search employee..."
            className="
              h-10
              w-full
              rounded-lg
              border
              border-gray-200
              bg-slate-50
              pl-10
              pr-3
              text-sm
              outline-none
              transition
              focus:border-blue-500
              focus:bg-white
            "
          />
        </div>

        {/* Department */}
        <select
          className="
            h-10
            rounded-lg
            border
            border-gray-200
            bg-white
            px-3
            text-sm
            text-slate-700
            outline-none
            focus:border-blue-500
          "
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}

        >
          <option value={""}>All Departments</option>
          {departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          className="
            h-10
            rounded-lg
            border
            border-gray-200
            bg-white
            px-3
            text-sm
            text-slate-700
            outline-none
            focus:border-blue-500
          "
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value={""}>All Status</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        {/* Filter */}
        <button
          className="
            flex h-10 w-10 items-center justify-center
            rounded-lg border border-gray-200
            hover:bg-slate-100
            transition
          "
        >
          <Filter size={17} />
        </button>

        {/* Export */}
        <button
          className="
            flex items-center gap-2
            rounded-lg
            bg-blue-600
            px-4
            h-10
            text-sm
            font-medium
            text-white
            hover:bg-blue-700
            transition
          "
        >
          <Download size={16} />
          Export
        </button>

      </div>
    </div>
  );
}