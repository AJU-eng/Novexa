import { useEffect, useRef, useState } from "react";
import { MoreVertical, Pencil, Trash2, Users } from "lucide-react";
import { formatDate, daysLeft, initials, isOverdue } from "./projectUtils";

const statusStyles = {
    Planning: "bg-slate-100 text-slate-700",
    Active: "bg-green-100 text-green-700",
    "On Hold": "bg-amber-100 text-amber-700",
    Completed: "bg-emerald-100 text-emerald-700",
    Cancelled: "bg-red-100 text-red-700",
};

const priorityStyles = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-blue-100 text-blue-700",
    High: "bg-orange-100 text-orange-700",
    Critical: "bg-red-100 text-red-700",
};

export default function Row({ data, onEdit, onDelete, onTeam }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, [open]);

    const team = Array.isArray(data?.employees) ? data.employees : [];
    const overdue = isOverdue(data);
    const remaining = daysLeft(data?.expectedDead_line);

    return (
        <tr className="border-b border-gray-100 transition hover:bg-slate-50">
            {/* Project */}
            <td className="px-4 py-3">
                <h4 className="text-sm font-medium text-slate-900">
                    {data?.name}
                </h4>

                <p className="text-xs text-slate-400">{data?.id}</p>
            </td>

            {/* Client */}
            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.client_id || "—"}
            </td>

            {/* Schedule */}
            <td className="px-4 py-3">
                <p className="text-sm text-slate-600">
                    {formatDate(data?.start_date)}
                </p>

                <p className="text-xs text-slate-400">
                    Due {formatDate(data?.expectedDead_line)}
                </p>
            </td>

            {/* Status */}
            <td className="px-4 py-3">
                <span
                    className={`inline-flex min-w-[92px] items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[data?.status] || "bg-gray-100 text-gray-700"
                    }`}
                >
                    {data?.status || "—"}
                </span>
            </td>

            {/* Priority */}
            <td className="px-4 py-3">
                <span
                    className={`inline-flex min-w-[72px] items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold ${
                        priorityStyles[data?.priority] ||
                        "bg-gray-100 text-gray-700"
                    }`}
                >
                    {data?.priority || "—"}
                </span>
            </td>

            {/* Team */}
            <td className="px-4 py-3">
                <button
                    type="button"
                    onClick={() => onTeam(data)}
                    title="Manage team"
                    className="flex items-center gap-2 text-left"
                >
                    {team.length === 0 ? (
                        <span className="text-sm text-slate-400 underline-offset-2 hover:underline">
                            Unassigned
                        </span>
                    ) : (
                        <>
                            <div className="flex -space-x-2">
                                {team.slice(0, 3).map((member, index) => (
                                    <span
                                        key={`${member}-${index}`}
                                        title={member}
                                        className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-600 text-[10px] font-semibold text-white"
                                    >
                                        {initials(member)}
                                    </span>
                                ))}
                            </div>

                            <span className="text-xs text-slate-500 underline-offset-2 hover:underline">
                                {team.length} member
                                {team.length > 1 ? "s" : ""}
                            </span>
                        </>
                    )}
                </button>
            </td>

            {/* Deadline health */}
            <td className="px-4 py-3">
                {overdue ? (
                    <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700">
                        Overdue
                        {remaining !== null && ` by ${Math.abs(remaining)}d`}
                    </span>
                ) : remaining === null ? (
                    <span className="text-sm text-slate-400">—</span>
                ) : remaining < 0 ? (
                    <span className="text-xs text-slate-500">
                        {Math.abs(remaining)}d left
                    </span>
                ) : (
                    <span
                        className={`text-xs font-medium ${
                            remaining <= 7
                                ? "text-amber-600"
                                : "text-slate-500"
                        }`}
                    >
                        {remaining}d left
                    </span>
                )}
            </td>

            {/* Action */}
            <td className="relative px-4 py-3">
                <div ref={menuRef} className="relative inline-block text-left">
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="rounded-md p-1.5 text-slate-500 transition hover:bg-gray-100"
                    >
                        <MoreVertical size={18} />
                    </button>

                    {open && (
                        <div className="absolute right-0 z-50 mt-1 w-36 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    onEdit(data);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm transition hover:bg-gray-100"
                            >
                                <Pencil size={15} />
                                Edit
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    onTeam(data);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm transition hover:bg-gray-100"
                            >
                                <Users size={15} />
                                Team
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    onDelete(data);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                            >
                                <Trash2 size={15} />
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            </td>
        </tr>
    );
}
