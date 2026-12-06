import { useDispatch, useSelector } from "react-redux";
import Row from "./Row";
import { useEffect } from "react";
import { getEmployeeAttendances } from "../../redux/slices/user/userThunk";


export default function AttendanceTable({ attendance }) {
    // const employees = [{ id: "WF-00824", name: "Sarah Jenkins", department: "Engineering", designation: "Lead Frontend Engineer", status: "Active", joiningDate: "Oct 12, 2021", avatar: "https://i.pravatar.cc/100?img=32", }, { id: "WF-00911", name: "Marcus Thorne", department: "Marketing", designation: "Senior Brand Manager", status: "On Leave", joiningDate: "Jan 05, 2022", avatar: "https://i.pravatar.cc/100?img=12", }, { id: "WF-00755", name: "Elena Rodriguez", department: "Engineering", designation: "DevOps Architect", status: "Remote", joiningDate: "May 19, 2020", avatar: "https://i.pravatar.cc/100?img=48", }, { id: "WF-00642", name: "Thomas Wu", department: "Finance", designation: "Director of Accounts", status: "Active", joiningDate: "Nov 30, 2019", avatar: "https://i.pravatar.cc/100?img=15", },];
    

    return (
        <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <table className="w-full">

                <thead className="bg-slate-50">

                    <tr className="text-left">

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Employee
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Date
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Check-in
                        </th>

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            checkout
                        </th>

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            location
                        </th>


                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Status
                        </th>

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Total hours
                        </th>



                    </tr>

                </thead>

                <tbody>
                    {attendance.map((employee) => (
                        <Row
                            key={employee.id}
                            employee={employee}
                        />
                    ))}
                </tbody>

            </table>

            {/* Footer */}

            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">

                <p className="text-sm text-slate-500">
                    Showing <span className="font-medium">1–10</span> of{" "}
                    <span className="font-medium">248</span>
                </p>

                <div className="flex items-center gap-1">

                    <button className="flex h-8 w-8 items-center justify-center rounded-md border hover:bg-slate-100">
                        &lt;
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
                        1
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        2
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        3
                    </button>

                    <span className="px-1 text-slate-400">...</span>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        25
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md border hover:bg-slate-100">
                        &gt;
                    </button>

                </div>

            </div>

        </div>
    );
}