import { useDispatch, useSelector } from "react-redux";
import EmployeeTable from "../components/Employees/EmployeeTable";
import FilterBar from "../components/Employees/FilterBar";
import DirectoryHeader from "../components/Employees/Header";
import StatsCards from "../components/Employees/StatsCard";
import { useEffect, useState } from "react";
import { getEmployees } from "../redux/slices/user/userThunk";

export default function EmployeeDirectory() {
    const dispatch = useDispatch()
    const employees = useSelector((state) => state.user.employees)
    const [selectedDepartment, setSelectedDepartment] = useState("")
    const [selectedStatus, setSelectedStatus] = useState("")
    const [search, setSearch] = useState("");
    // const departments = employees.map((employee) => employee.department)
    const departments = [...new Set(employees.map(employee => employee.department))];
    const statuses = [...new Set(employees.map(employee => employee.status))];
    // const statuses = employees.map((employee) => employee.status)

    const filteredEmployees = employees.filter((employee) => {
        const value = search.toLowerCase();


        const matchesSearch =
            employee.f_name?.toLowerCase().includes(value) ||
            employee.L_name?.toLowerCase().includes(value) ||
            employee.email?.toLowerCase().includes(value) ||
            employee.id?.toLowerCase().includes(value)

        const matchesDepartment = !selectedDepartment || employee.department == selectedDepartment

        const matchesStatus = !selectedStatus || employee.status == selectedStatus

        return matchesSearch && matchesDepartment && matchesStatus;

    });
    useEffect(() => {
        dispatch(getEmployees())
    }, [])
    useEffect(() => {
        console.log(employees);

    }, [employees])
    return (
        <div className="px-8 ">

            <DirectoryHeader employees={employees} />

            <StatsCards employees={employees} />
            <FilterBar search={search}
                setSearch={setSearch}
                departments={departments}
                statuses={statuses}
                selectedDepartment={selectedDepartment}
                setSelectedDepartment={setSelectedDepartment}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus} />

            <EmployeeTable employees={filteredEmployees} />
        </div>
    );
}