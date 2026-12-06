import { ClipboardList, Loader2, TriangleAlert } from "lucide-react";
import Row from "./Row";

export default function Table({
    backlogs,
    loading = false,
    error = "",
    total = 0,
    projectNames,
    workTypeNames,
    onEdit,
    onDelete,
    selected = new Set(),
    onToggle,
    onToggleAll,
}) {
    const list = backlogs || [];

    // The header checkbox covers what is on screen, not the whole backlog: the
    // user may have filtered down to one project and meant to tick that page.
    const visibleIDs = list.map((item) => item.id);

    const allVisibleSelected =
        visibleIDs.length > 0 &&
        visibleIDs.every((id) => selected.has(id));

    const someVisibleSelected = visibleIDs.some((id) => selected.has(id));

    return (
        <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[920px]">
                    <thead className="bg-slate-50">
                        <tr className="text-left">
                            <th className="w-10 px-4 py-3">
                                <input
                                    type="checkbox"
                                    checked={allVisibleSelected}
                                    ref={(node) => {
                                        if (node) {
                                            node.indeterminate =
                                                !allVisibleSelected &&
                                                someVisibleSelected;
                                        }
                                    }}
                                    onChange={() =>
                                        onToggleAll?.(visibleIDs)
                                    }
                                    disabled={list.length === 0}
                                    aria-label="Select all visible items"
                                    className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Backlog Item
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Project
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Work Type
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Sprint
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Status
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Last Updated
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Action
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-4 py-16 text-center"
                                >
                                    <Loader2
                                        size={26}
                                        className="mx-auto animate-spin text-blue-500"
                                    />

                                    <p className="mt-3 text-sm text-slate-500">
                                        Loading backlog...
                                    </p>
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan={8}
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
                                    colSpan={8}
                                    className="px-4 py-16 text-center"
                                >
                                    <ClipboardList
                                        size={26}
                                        className="mx-auto text-slate-300"
                                    />

                                    <p className="mt-3 text-sm text-slate-500">
                                        No backlog items yet.
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Add the first item with the &quot;Add
                                        Backlog Item&quot; button.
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
                                    selected={selected.has(item.id)}
                                    onToggle={onToggle}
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
                    items
                </p>
            </div>
        </div>
    );
}
