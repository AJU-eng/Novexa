import { useMemo, useState } from "react";
import { Loader2, Search, UserMinus, UserPlus, Users, X } from "lucide-react";
import { imageUrl } from "../../redux/services/axios";
import { formatDate, initials } from "./projectUtils";

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const MemberAvatar = ({ member }) => (
    <img
        src={`${imageUrl}/${member.photo}`}
        alt={member.name}
        onError={(event) => {
            event.currentTarget.style.display = "none";
        }}
        className="h-9 w-9 shrink-0 rounded-full object-cover"
    />
);

const FallbackAvatar = ({ name }) => (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-600 text-xs font-semibold text-white">
        {initials(name)}
    </span>
);

export default function ManageTeamModal({
    project,
    members = [],
    employees = [],
    loading = false,
    busyId = "",
    error = "",
    onAdd,
    onRemove,
    onClose,
}) {
    const [search, setSearch] = useState("");

    const onTeam = useMemo(
        () => new Set(members.map((member) => member.employee_id)),
        [members],
    );

    const available = useMemo(() => {
        const query = search.toLowerCase().trim();

        const pool = employees.filter(
            (employee) => !onTeam.has(employee.id),
        );

        if (!query) return pool;

        return pool.filter(
            (employee) =>
                employee.name?.toLowerCase().includes(query) ||
                employee.id?.toLowerCase().includes(query),
        );
    }, [employees, onTeam, search]);

    if (!project) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-gray-200 bg-slate-50 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                            <Users size={22} />
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Manage team
                            </h3>

                            <p className="mt-0.5 text-sm text-gray-500">
                                {project.name} ({project.id}) —{" "}
                                {members.length} member
                                {members.length === 1 ? "" : "s"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                    {/* Current team */}
                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                            Current team
                        </h4>

                        {loading ? (
                            <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-8 text-sm text-gray-500">
                                <Loader2
                                    size={16}
                                    className="animate-spin text-blue-500"
                                />
                                Loading members...
                            </div>
                        ) : members.length === 0 ? (
                            <p className="mt-3 rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
                                No members assigned to this project yet.
                            </p>
                        ) : (
                            <ul className="mt-3 space-y-2">
                                {members.map((member) => (
                                    <li
                                        key={member.employee_id}
                                        className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 px-4 py-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            {member.photo ? (
                                                <MemberAvatar
                                                    member={member}
                                                />
                                            ) : (
                                                <FallbackAvatar
                                                    name={member.name}
                                                />
                                            )}

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-gray-900">
                                                    {member.name}
                                                </p>

                                                <p className="truncate text-xs text-gray-500">
                                                    {member.designation ||
                                                        "—"}
                                                    {member.department
                                                        ? ` • ${member.department}`
                                                        : ""}
                                                    {" • "}
                                                    {member.employee_id}
                                                </p>

                                                <p className="text-xs text-gray-400">
                                                    Assigned on{" "}
                                                    {formatDate(
                                                        member.assigned_at,
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onRemove?.(member)
                                            }
                                            disabled={Boolean(busyId)}
                                            title={`Remove ${member.name}`}
                                            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {busyId ===
                                            member.employee_id ? (
                                                <Loader2
                                                    size={14}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <UserMinus size={14} />
                                            )}
                                            Remove
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* Add members */}
                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                            Add members
                        </h4>

                        <div className="relative mt-3">
                            <Search
                                size={16}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search employees by name or id..."
                                className={`${inputClass} pl-9`}
                            />
                        </div>

                        <div className="mt-3 max-h-56 overflow-y-auto rounded-lg border border-gray-200">
                            {available.length === 0 ? (
                                <p className="px-4 py-6 text-center text-sm text-gray-500">
                                    {employees.length
                                        ? search
                                            ? "No matching employees."
                                            : "Every employee is already on this project."
                                        : "No employees available."}
                                </p>
                            ) : (
                                available.map((employee) => (
                                    <button
                                        key={employee.id}
                                        type="button"
                                        onClick={() =>
                                            onAdd?.(employee)
                                        }
                                        disabled={Boolean(busyId)}
                                        className="flex w-full items-center justify-between gap-3 border-b border-gray-100 px-4 py-2.5 text-left transition last:border-b-0 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <span className="flex items-center gap-3">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                                                {initials(employee.name)}
                                            </span>

                                            <span className="text-sm text-slate-700">
                                                {employee.name}
                                            </span>
                                        </span>

                                        <span className="flex items-center gap-3">
                                            <span className="text-xs text-slate-400">
                                                {employee.id}
                                            </span>

                                            {busyId === employee.id ? (
                                                <Loader2
                                                    size={15}
                                                    className="animate-spin text-blue-500"
                                                />
                                            ) : (
                                                <UserPlus
                                                    size={15}
                                                    className="text-blue-600"
                                                />
                                            )}
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end border-t border-gray-200 bg-white px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
