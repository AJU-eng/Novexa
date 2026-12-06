import { useDispatch, useSelector } from "react-redux";
import { useEffect, useMemo, useState } from "react";

import StatsCards from "../components/Attendance/StatsCard";
import AttendanceTable from "../components/Attendance/Table";
import FilterBar from "../components/Attendance/FilterBar";
import { getEmployeeAttendances } from "../redux/slices/user/userThunk";
import { punchMinutes } from "../utils/attendanceTime";

export default function AttendanceDirectory() {
    const dispatch = useDispatch();
    const attendance = useSelector((state) => state.user.attendances);
  

    const departments = useMemo(() => {
        return [...new Set(attendance.map(emp => emp.department).filter(Boolean))];
    }, [attendance]);

    

    // Punches are stored as the office wall clock, so the early/on-time/late
    // rule reads minutes past midnight. It used to substring the raw string,
    // which silently produced NaN if the driver ever handed back a different
    // shape and pushed every employee into "Late".
    const getAttendanceStatus = (checkIn) => {
        const minutes = punchMinutes(checkIn);

        if (minutes == null) return "Absent";

        const officeStartMinutes = 9 * 60 + 30;

        if (minutes < officeStartMinutes) return "Early";
        if (minutes === officeStartMinutes) return "On Time";
        return "Late";
    };
    const [filters, setFilters] = useState({
        search: "",
        department: "",
        status: "",
        date: "",
    });

    useEffect(() => {
        dispatch(getEmployeeAttendances());
    }, [dispatch]);

    const attendanceWithStatus = useMemo(() => {
        return attendance.map((emp) => ({
            ...emp,
            status: getAttendanceStatus(emp.check_in),
        }));
    }, [attendance]);

    const filteredAttendance = useMemo(() => {
        return attendanceWithStatus.filter((emp) => {
            // Search
            const searchMatch =
                filters.search === "" ||
                emp.empFname
                    ?.toLowerCase()
                    .includes(filters.search.toLowerCase()) ||
                emp.empMname
                    ?.toLowerCase()
                    .includes(filters.search.toLowerCase()) ||
                emp.empLname
                    ?.toLowerCase()
                    .includes(filters.search.toLowerCase());

            // Department
            const departmentMatch =
                filters.department === "" ||
                emp.department === filters.department;

            // Status
            const statusMatch =
                filters.status === "" ||
                emp.status === filters.status;

            // Date
            const dateMatch =
                filters.date === "" ||
                emp.attendance_date?.slice(0, 10) === filters.date;

            return (
                searchMatch &&
                departmentMatch &&
                statusMatch &&
                dateMatch
            );
        });
    }, [attendanceWithStatus, filters]);

    return (
        <div className="px-8">
            <StatsCards employees={filteredAttendance} />

            <FilterBar
                filters={filters}
                setFilters={setFilters}
                departments={departments}
            />

            <AttendanceTable attendance={filteredAttendance} />
        </div>
    );
}