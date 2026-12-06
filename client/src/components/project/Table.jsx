import { FolderOpen, Loader2, TriangleAlert } from "lucide-react";
import Row from "./Row";

export default function Table({
    projects,
    loading = false,
    error = "",
    total = 0,
    onEdit,
    onDelete,
    onTeam,
}) {
    const list = projects || [];

    return (
        <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-slate-50">
                        <tr className="text-left">
                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Project
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Client
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Schedule
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Status
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Priority
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Team
                            </th>

                            <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                                Deadline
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
                                        Loading projects...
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
                                    <FolderOpen
                                        size={26}
                                        className="mx-auto text-slate-300"
                                    />

                                    <p className="mt-3 text-sm text-slate-500">
                                        No projects found.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            list.map((project) => (
                                <Row
                                    key={project.id}
                                    data={project}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    onTeam={onTeam}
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
                    projects
                </p>
            </div>
        </div>
    );
}
