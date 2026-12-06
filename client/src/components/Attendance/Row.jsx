

import { imageUrl } from "../../redux/services/axios";
import {
    formatHours,
    formatPunchDay,
    formatPunchTime,
    workedHours,
} from "../../utils/attendanceTime";

export default function Row({ employee }) {
    const statusStyles = {
        Early: "bg-blue-100 text-blue-700",
        "On Time": "bg-green-100 text-green-700",
        Late: "bg-yellow-100 text-yellow-700",
        Absent: "bg-red-100 text-red-700",
    };
    return (
        <tr className="border-b border-gray-100 transition hover:bg-slate-50">
            {/* Employee */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <img
                        src={`${imageUrl}/${employee?.photo}`}
                        alt={employee.f_name}
                        className="h-9 w-9 rounded-full object-cover"
                    />

                    <div>
                        <h4 className="text-sm font-medium text-slate-900">
                            {employee?.empFname} {employee?.empMname} {employee?.empLname}
                        </h4>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {employee?.empd_id}
                        </p>
                    </div>
                </div>
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {formatPunchDay(employee?.attendance_date)}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {formatPunchTime(employee?.check_in)}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {employee?.check_out?.Valid
                    ? formatPunchTime(employee.check_out)
                    : "Not punched out"}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {employee?.latitude?.String || "--"}
            </td>


            <td className="px-4 py-3">


                <span
                    className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[employee.status]}`}
                >
                    {employee.status}
                </span>

            </td>

            <td className="px-4 py-3 text-sm text-slate-500">
                {formatHours(workedHours(employee?.check_in, employee?.check_out))}
            </td>

        </tr>
    );
}