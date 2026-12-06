import { useEffect, useMemo, useState } from "react";
import LeaveFilterBar from "../components/Leave/FilterBar";
import StatsCards from "../components/Leave/StatsCard";
import LeaveTable from "../components/Leave/Table";
import { useDispatch, useSelector } from "react-redux";
import { GetLeaveRequestData, LeaveStatsData } from "../redux/slices/user/userThunk";

export default function LeaveManagement() {
    const dispatch = useDispatch();

    const leaves = useSelector((state) => state.user.leaves);
    const leaveStats=useSelector((state)=>state.user.leaveStatsData)

    const [filters, setFilters] = useState({
        search: "",
        leaveType: "",
        department: "",
        status: "",
        fromDate: "",
        toDate: "",
    });

    const departments = useMemo(() => {
        return [
            ...new Set(
                (leaves || [])
                    .map((item) => item.department)
                    .filter(Boolean)
            ),
        ];
    }, [leaves]);

    const leaveTypes = useMemo(() => {
        return [
            ...new Set(
                (leaves || [])
                    .map((item) => item.leave_type)
                    .filter(Boolean)
            ),
        ];
    }, [leaves]);

    useEffect(() => {
        dispatch(GetLeaveRequestData());
        dispatch(LeaveStatsData())
    }, [dispatch]);

    const filteredLeaves = useMemo(() => {
        if (!Array.isArray(leaves)) return [];

        return leaves.filter((leave) => {
            const employeeName = `${leave?.f_name || ""} ${leave?.m_name || ""} ${leave?.l_name || ""}`
                .toLowerCase();

            const searchMatch =
                !filters.search ||
                employeeName.includes(filters.search.toLowerCase()) ||
                (leave?.employee_id || "")
                    .toLowerCase()
                    .includes(filters.search.toLowerCase());

            const departmentMatch =
                !filters.department ||
                leave?.department === filters.department;

            const leaveTypeMatch =
                !filters.leaveType ||
                leave?.leave_type === filters.leaveType;

            const statusMatch =
                !filters.status ||
                leave?.status.toLowerCase() === filters.status.toLowerCase();


            const fromDateMatch = !filters.fromDate || leave.from_date.slice(0, 10) >= filters.fromDate;

            const toDateMatch = !filters.toDate || leave.to_date.slice(0, 10) <= filters.toDate;


            return (
                searchMatch &&
                departmentMatch &&
                leaveTypeMatch &&
                statusMatch &&
                fromDateMatch &&
                toDateMatch
            );
        });
    }, [leaves, filters]);

    return (
        <>
            <StatsCards leaves={leaveStats} totalLeaves={filteredLeaves} />

            <LeaveFilterBar
                filters={filters}
                setFilters={setFilters}
                department={departments}
                leaveType={leaveTypes}
            />

            <LeaveTable attendance={filteredLeaves} />
        </>
    );
}