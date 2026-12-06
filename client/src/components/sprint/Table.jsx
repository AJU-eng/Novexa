import { Loader2, Rocket, TriangleAlert } from "lucide-react";
import Row from "./Row";

const columns = [
    "Sprint",
    "Name",
    "Project",
    "Focus",
    "Progress",
    "Dates",
    "Duration",
    "Priority",
    "Status",
    "Action",
];

export default function Table({
    sprints,
    loading = false,
    error = "",
    total = 0,
    projectNames,
    workTypeNames,
    onEdit,
    onDelete,
    onView,
}) {
    const list = sprints || [];

    return (
        <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1080px]">
                    <thead className="bg-slate-50">
                        <tr className="text-left">
                            {columns.map((column) => (
                                <th
                                    key={column}
                                    className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500"
                                >
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-16 text-center"
                                >
                                    <Loader2
                                        size={26}
                                        className="mx-auto animate-spin text-blue-500"
                                    />

                                    <p className="mt-3 text-sm text-slate-500">
                                        Loading sprints...
                                    </p>
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-16 text-center"
                                >
                                    <TriangleAlert
                                        size={26}
                                        className="mx-auto text-red-500"
                                    />

                                    <p className="mt-3 text-sm text-red-600">
                                        {error}
                                    </p>
                                </td>
                            </tr>
                        ) : list.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-16 text-center"
                                >
                                    <Rocket
                                        size={26}
                                        className="mx-auto text-slate-300"
                                    />

                                    <p className="mt-3 text-sm text-slate-500">
                                        No sprints yet.
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Add the first sprint with the &quot;Add
                                        Sprint&quot; button. It picks up the
                                        project&apos;s unassigned backlog items
                                        automatically.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            list.map((item) => (
                                <Row
                                    key={item.id}
                                    data={item}
                                    projectName={projectNames?.get(
                                        item.project_id,
                                    )}
                                    workTypeName={workTypeNames?.get(
                                        item.work_type,
                                    )}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    onView={onView}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                <p className="text-sm text-slate-500">
                    Showing{" "}
                    <span className="font-medium text-slate-700">
                        {list.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-slate-700">
                        {total}
                    </span>{" "}
                    sprints
                </p>
            </div>
        </div>
    );
}
