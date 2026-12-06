import { useEffect, useRef, useState } from "react";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { formatDateTime, statusDotStyles, statusStyles } from "./backlogUtils";

export default function Row({
    data,
    projectName,
    workTypeName,
    onEdit,
    onDelete,
    selected = false,
    onToggle,
}) {    const [open, setOpen] = useState(false);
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

    return (
        <tr
            className={`border-b border-gray-100 transition ${
                selected ? "bg-blue-50/60" : "hover:bg-slate-50"
            }`}
        >
            {/* Select */}
            <td className="px-4 py-3">
                <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggle?.(data?.id)}
                    aria-label={`Select ${data?.title || "backlog item"}`}
                    className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
            </td>

            {/* Title */}
            <td className="px-4 py-3">
                <h4 className="text-sm font-medium text-slate-900">
                    {data?.title || "Untitled item"}
                </h4>

                <p
                    className="text-xs text-slate-400"
                    title={data?.id}
                >
                    {data?.id}
                </p>
            </td>

            {/* Project */}
            <td className="px-4 py-3">
                <p className="text-sm text-slate-600">
                    {projectName || data?.project_id || "—"}
                </p>

                <p className="text-xs text-slate-400">
                    {data?.project_id}
                </p>
            </td>

            {/* Work type */}
            <td className="px-4 py-3">
                <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                    {workTypeName || "Unknown type"}
                </span>
            </td>

            {/* Sprint */}
            <td className="px-4 py-3">
                {data?.sprint_number ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        Sprint {data.sprint_number}
                    </span>
                ) : (
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                        Unassigned
                    </span>
                )}
            </td>

            {/* Status */}
            <td className="px-4 py-3">
                <span
                    className={`inline-flex min-w-[104px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[data?.status] || "bg-gray-100 text-gray-700"
                    }`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${
                            statusDotStyles[data?.status] || "bg-gray-400"
                        }`}
                    />

                    {data?.status || "—"}
                </span>
            </td>

            {/* Last updated */}
            <td className="px-4 py-3">
                <p className="text-sm text-slate-600">
                    {formatDateTime(data?.updated_at || data?.created_at)}
                </p>

                <p className="text-xs text-slate-400">
                    Added {formatDateTime(data?.created_at)}
                </p>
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
