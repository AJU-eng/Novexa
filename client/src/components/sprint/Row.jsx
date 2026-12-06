import { useEffect, useRef, useState } from "react";
import { ListChecks, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
    durationInDays,
    formatDate,
    priorityDotStyles,
    priorityStyles,
    statusDotStyles,
    statusStyles,
} from "./sprintUtils";

export default function Row({
    data,
    projectName,
    workTypeName,
    onEdit,
    onDelete,
    onView,
}) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    // item_total / item_done come from the server as the backlog tallies for
    // this sprint, so the progress column needs no extra request.
    const itemTotal = data?.item_total || 0;
    const itemDone = data?.item_done || 0;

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
        <tr className="border-b border-gray-100 transition hover:bg-slate-50">
            {/* Sprint number */}
            <td className="px-4 py-3">
                <span className="inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                    {data?.sprint_number ?? "—"}
                </span>
            </td>

            {/* Name */}
            <td className="px-4 py-3">
                <h4 className="text-sm font-medium text-slate-900">
                    {data?.name || "Untitled sprint"}
                </h4>

                <p className="text-xs text-slate-400" title={data?.id}>
                    {data?.id}
                </p>
            </td>

            {/* Project */}
            <td className="px-4 py-3">
                <p className="text-sm text-slate-600">
                    {projectName || data?.project_id || "—"}
                </p>

                <p className="text-xs text-slate-400">{data?.project_id}</p>
            </td>

            {/* Focus label. Optional: a sprint holds tasks of every work type,
                so this is only a hint and the mix lives in the detail view. */}
            <td className="px-4 py-3">
                {workTypeName ? (
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                        {workTypeName}
                    </span>
                ) : (
                    <span className="text-sm text-slate-300">—</span>
                )}
            </td>

            {/* Backlog progress */}
            <td className="px-4 py-3">
                {itemTotal > 0 ? (
                    <div className="min-w-[8.5rem]">
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-medium text-slate-700">
                                {itemDone}/{itemTotal}
                            </span>

                            <span className="text-xs text-slate-400">
                                done
                            </span>
                        </div>

                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-all"
                                style={{
                                    width: `${Math.round((itemDone / itemTotal) * 100)}%`,
                                }}
                            />
                        </div>
                    </div>
                ) : (
                    <p className="text-sm text-slate-400">No items</p>
                )}
            </td>

            {/* Dates */}
            <td className="px-4 py-3">
                <p className="text-sm text-slate-600">
                    {formatDate(data?.start_date)}
                </p>

                <p className="text-xs text-slate-400">
                    to {formatDate(data?.end_date)}
                </p>
            </td>

            {/* Duration */}
            <td className="px-4 py-3 text-sm text-slate-600">
                {durationInDays(data?.start_date, data?.end_date)}
            </td>

            {/* Priority */}
            <td className="px-4 py-3">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        priorityStyles[data?.priority] || "bg-gray-100 text-gray-700"
                    }`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${
                            priorityDotStyles[data?.priority] || "bg-gray-400"
                        }`}
                    />

                    {data?.priority || "—"}
                </span>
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
                        <div className="absolute right-0 z-50 mt-1 w-40 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    onView(data);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm transition hover:bg-gray-100"
                            >
                                <ListChecks size={15} />
                                View tasks
                            </button>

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
