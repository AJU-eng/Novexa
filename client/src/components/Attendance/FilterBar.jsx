import {
    Search,
    CalendarDays,
} from "lucide-react";

export default function FilterBar({
    filters,
    setFilters,
    departments,
    dates,
}) {

    const handleChange = (e) => {
        setFilters((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    return (
        <div className="mt-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">

                {/* Search */}
                <div className="xl:col-span-2">
                    <label className="mb-2 block text-sm font-medium">
                        Employee
                    </label>

                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            name="search"
                            value={filters.search}
                            onChange={handleChange}
                            placeholder="Search employee..."
                            className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                    </div>
                </div>

                {/* Department */}
                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Department
                    </label>

                    <select
                        name="department"
                        value={filters.department}
                        onChange={handleChange}
                        className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                    >
                        <option value="">All Departments</option>
                        {departments.map((department) => (
                            <option key={department} value={department}>
                                {department}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Date */}
                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Date
                    </label>

                    <div className="relative">
                        <CalendarDays
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="date"
                            name="date"
                            value={filters.date}
                            onChange={handleChange}
                            className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                    </div>
                </div>

                {/* Status */}
                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Status
                    </label>

                    <select
                        name="status"
                        value={filters.status}
                        onChange={handleChange}
                        className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                    >
                        <option value="">All</option>
                        <option value="Early">Early</option>
                        <option value="On Time">On Time</option>
                        <option value="Late">Late</option>
                        <option value="Absent">Absent</option>
                    </select>
                </div>

            </div>
        </div>
    );
}