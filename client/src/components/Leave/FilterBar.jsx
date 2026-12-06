import {
    Search,
    CalendarDays,
    BriefcaseBusiness,
    Leaf,
} from "lucide-react";

export default function LeaveFilterBar({ filters, setFilters, department, leaveType }) {
    const handleChange = (e) => {
        setFilters((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    return (
        <div className="mt-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-end">
                {/* Search */}
                <div>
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
                            value={filters?.search}
                            onChange={handleChange}
                            placeholder="Search employee..."
                            className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none" />
                    </div>
                </div>

                {/* Leave Type */}
                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Leave Type
                    </label>

                    <div className="relative">
                        <Leaf
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <select
                            name="leaveType"
                            value={filters?.leaveType}
                            onChange={handleChange}
                            className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 appearance-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                        >
                            <option value="">All Leave Types</option>
                            {leaveType.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Department */}
                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Department
                    </label>

                    <div className="relative">
                        <BriefcaseBusiness
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <select
                            name="department"
                            value={filters?.department}
                            onChange={handleChange}
                            className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 appearance-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                        >
                            <option value="">All Departments</option>
                            {department.map((department) => (
                                <option key={department} value={department}>
                                    {department}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Date */}
                <div>
                    <label className="mb-2 block text-sm font-medium">
                       From Date
                    </label>

                    <div className="relative">
                        <CalendarDays
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="date"
                            name="fromDate"
                            value={filters?.fromDate}
                            onChange={handleChange}
                            className="w-full h-10 rounded-lg border border-gray-300 pl-10 pr-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                    </div>
                </div>
                <div>
                    <label className="mb-2 block text-sm font-medium">
                       To Date
                    </label>

                    <div className="relative">
                        <CalendarDays
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="date"
                            name="toDate"
                            value={filters?.toDate}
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
                        value={filters?.status}
                        onChange={handleChange}
                        className="w-full h-10 rounded-lg border border-gray-300 px-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                    >
                        <option value="">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
            </div>
        </div>
    );
}