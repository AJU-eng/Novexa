import { Check, X } from "lucide-react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { imageUrl } from "../../redux/services/axios";
import {
    ApproveLeave,
    GetLeaveRequestData,
} from "../../redux/slices/user/userThunk";
import { formatDayLabel } from "../../utils/dayLabel";

const messageFrom = (error, fallback) =>
    error?.err || error?.error || error?.message || fallback;

const leaveTypeStyles = {
    "Casual Leave": "bg-blue-100 text-blue-700",
    "Sick Leave": "bg-red-100 text-red-700",
    "Earned Leave": "bg-green-100 text-green-700",
    "Maternity Leave": "bg-pink-100 text-pink-700",
    "Paternity Leave": "bg-indigo-100 text-indigo-700",
    "Work From Home": "bg-purple-100 text-purple-700",
};

const statusStyles = {
    PENDING: "bg-yellow-100 text-yellow-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-gray-100 text-gray-700",
};

const getDuration = (fromDate, toDate) => {
    const start = new Date(fromDate);
    const end = new Date(toDate);

    const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

    return `${diff} ${diff === 1 ? "day" : "days"}`;
};

const decidedBy = (leave) => {
    const name = [leave.approver_firstName, leave.approver_lastName]
        .filter(Boolean)
        .join(" ")
        .trim();

    if (name) return name;

    return [leave.rejecter_firstName, leave.rejecter_lastName]
        .filter(Boolean)
        .join(" ")
        .trim();
};

export default function Row({ employee, onReject }) {
    const dispatch = useDispatch();

    const handleApprove = async (id) => {
        try {
            await dispatch(ApproveLeave(id)).unwrap();

            dispatch(GetLeaveRequestData());
            toast.success("Leave approved.");
        } catch (error) {
            toast.error(messageFrom(error, "Unable to approve this leave."));
        }
    };

    return (
        <tr className="border-b border-gray-100 transition hover:bg-slate-50">
            {/* Employee */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <img
                        src={`${imageUrl}/${employee?.photo}`}
                        alt={employee?.f_name}
                        className="h-9 w-9 rounded-full object-cover"
                    />

                    <div>
                        <h4 className="text-sm font-medium text-slate-900">
                            {employee?.f_name} {employee?.m_name}{" "}
                            {employee?.l_name}
                        </h4>

                        <p className="text-xs text-slate-400">
                            {employee?.employee_id}
                        </p>
                    </div>
                </div>
            </td>

            <td className="px-4 py-3">
                <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                        leaveTypeStyles[employee?.leave_type] ||
                        "bg-gray-100 text-gray-700"
                    }`}
                >
                    {employee?.leave_type}
                </span>
            </td>

            <td className="px-4 py-3 text-sm font-medium text-slate-600">
                {employee?.from_date === employee?.to_date
                    ? formatDayLabel(employee?.from_date)
                    : `${formatDayLabel(employee?.from_date)} - ${formatDayLabel(
                          employee?.to_date
                      )}`}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {employee?.is_half_day
                    ? "Half day"
                    : getDuration(employee?.from_date, employee?.to_date)}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {employee?.reason || "--"}
            </td>

            <td className="px-4 py-3">
                <span
                    className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium ${
                        statusStyles[employee?.status] ||
                        "bg-gray-100 text-gray-700"
                    }`}
                >
                    {employee?.status}
                </span>
            </td>

            {/*
                For a pending request this column holds the two decisions. For an
                already decided one it used to render a second copy of the status
                badge, which meant every row showed its status twice, and the
                colour test compared against "Approved" while the database stores
                "APPROVED", so anything not pending came out red. It now shows
                who decided and, for a rejection, the reason they gave.
            */}
            <td className="px-4 py-3">
                {employee?.status === "PENDING" ? (
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleApprove(employee?.id)}
                            title="Approve"
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 text-green-600 hover:bg-green-200"
                        >
                            <Check size={16} />
                        </button>

                        <button
                            onClick={() => onReject(employee)}
                            title="Reject"
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="text-xs text-slate-500">
                        {decidedBy(employee) && (
                            <p>
                                {employee?.status === "APPROVED" ? "Approved" : "Rejected"} by{" "}
                                <span className="font-medium text-slate-700">
                                    {decidedBy(employee)}
                                </span>
                            </p>
                        )}

                        {employee?.status === "REJECTED" && (
                            <p className="mt-1 text-red-600">
                                {employee?.reject_reason || "No reason given"}
                            </p>
                        )}
                    </div>
                )}
            </td>
        </tr>
    );
}
