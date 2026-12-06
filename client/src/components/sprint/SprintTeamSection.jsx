import { useEffect, useMemo, useState } from "react";
import {
    Loader2,
    Plus,
    Search,
    UserMinus,
    UserPlus,
    Users,
} from "lucide-react";
import { toast } from "react-toastify";
import { imageUrl } from "../../redux/services/axios";
import { fetchProjectMembers } from "../project/projectApi";
import { initials } from "../project/projectUtils";
import {
    addSprintMembers,
    fetchSprintMembers,
    messageFrom,
    removeSprintMember,
} from "./sprintApi";

const searchClass =
    "w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const PersonAvatar = ({ person }) =>
    person.photo ? (
        <img
            src={`${imageUrl}/${person.photo}`}
            alt={person.name}
            onError={(event) => {
                event.currentTarget.style.display = "none";
            }}
            className="h-8 w-8 shrink-0 rounded-full object-cover"
        />
    ) : (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
            {initials(person.name)}
        </span>
    );

// Who is working on a sprint. The people here are a subset of the sprint's
// project team, so the only pool offered is that project team: someone not on
// the project yet has to be added there first, which is what the server checks
// for as well.
export default function SprintTeamSection({ sprint }) {
    const [members, setMembers] = useState([]);
    const [projectMembers, setProjectMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState("");
    const [search, setSearch] = useState("");
    const [adding, setAdding] = useState(false);

    const sprintID = sprint?.id || "";
    const projectID = sprint?.project_id || "";

    // The panel is keyed by sprint id, so this remounts per sprint and the
    // loading state can start true and be cleared only from the callbacks.
    useEffect(() => {
        // A sprint always belongs to a project, so both ids being present is
        // the normal case. Guarding on the project too keeps a malformed row
        // from turning into a request for the whole employee list.
        if (!sprintID || !projectID) return;

        let cancelled = false;

        // Settled separately: the project team only feeds the picker, so a
        // failure there should not hide the people already on the sprint.
        Promise.allSettled([
            fetchSprintMembers(sprintID),
            fetchProjectMembers(projectID),
        ])
            .then(([teamResult, projectResult]) => {
                if (cancelled) return;

                if (teamResult.status === "fulfilled") {
                    setMembers(teamResult.value);
                    setError("");
                } else {
                    setMembers([]);

                    setError(
                        messageFrom(
                            teamResult.reason,
                            "Unable to load the sprint team.",
                        ),
                    );
                }

                setProjectMembers(
                    projectResult.status === "fulfilled"
                        ? projectResult.value
                        : [],
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [sprintID, projectID]);

    const onSprint = useMemo(
        () => new Set(members.map((member) => member.employee_id)),
        [members],
    );

    const available = useMemo(() => {
        const query = search.trim().toLowerCase();

        const pool = projectMembers.filter(
            (person) => !onSprint.has(person.employee_id),
        );

        if (!query) return pool;

        return pool.filter(
            (person) =>
                person.name?.toLowerCase().includes(query) ||
                person.employee_id?.toLowerCase().includes(query),
        );
    }, [projectMembers, onSprint, search]);

    // Only the sprint's own team changes when someone is added or taken off, so
    // the project team is not refetched here.
    const reloadMembers = async () => {
        const next = await fetchSprintMembers(sprintID).catch(() => null);

        if (next === null) return;

        setMembers(next);
    };

    const handleAdd = async (person) => {
        setBusy(person.employee_id);
        setError("");

        try {
            const response = await addSprintMembers(sprintID, [
                person.employee_id,
            ]);

            await reloadMembers();

            toast.success(
                response?.message ||
                    `${person.name} added to the sprint.`,
            );
        } catch (caught) {
            const message = messageFrom(
                caught,
                "Unable to add that person to the sprint.",
            );

            setError(message);
            toast.error(message);
        } finally {
            setBusy("");
        }
    };

    const handleRemove = async (person) => {
        setBusy(person.employee_id);
        setError("");

        try {
            await removeSprintMember(sprintID, person.employee_id);

            await reloadMembers();

            toast.success(`${person.name} removed from the sprint.`);
        } catch (caught) {
            const message = messageFrom(
                caught,
                "Unable to remove that person from the sprint.",
            );

            setError(message);
            toast.error(message);
        } finally {
            setBusy("");
        }
    };

    // A closed sprint's team is a record of who worked it, so it is shown but
    // not editable. This mirrors the task list above, which stops accepting
    // additions once the sprint is done.
    const isCompleted = sprint?.status === "Completed";

    return (
        <section className="mt-6">
            <div className="flex items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-slate-900">
                    Team
                </h4>

                {isCompleted ? (
                    <p className="text-xs text-slate-400">
                        This sprint is closed.
                    </p>
                ) : (
                    <button
                        type="button"
                        onClick={() => {
                            setError("");
                            setSearch("");
                            setAdding((open) => !open);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                    >
                        <Plus size={15} />
                        Add member
                    </button>
                )}
            </div>

            {!isCompleted && (
                <p className="mt-1 text-xs text-slate-400">
                    Only people on this sprint&apos;s project team can be
                    added.
                </p>
            )}

            {loading ? (
                <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <Loader2
                        size={16}
                        className="animate-spin text-blue-500"
                    />
                    Loading the team...
                </p>
            ) : members.length === 0 ? (
                <div className="mt-3 rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center">
                    <Users
                        size={22}
                        className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm text-slate-500">
                        No one is assigned to this sprint yet.
                    </p>
                </div>
            ) : (
                <ul className="mt-3 space-y-2">
                    {members.map((member) => (
                        <li
                            key={member.employee_id}
                            className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3.5 py-2.5"
                        >
                            <div className="flex min-w-0 items-center gap-2.5">
                                <PersonAvatar person={member} />

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-slate-900">
                                        {member.name}
                                    </p>

                                    <p className="truncate text-xs text-slate-400">
                                        {member.designation || "—"}
                                        {member.department
                                            ? ` • ${member.department}`
                                            : ""}
                                        {" • "}
                                        {member.employee_id}
                                    </p>
                                </div>
                            </div>

                            {!isCompleted && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleRemove(member)
                                    }
                                    disabled={Boolean(busy)}
                                    title={`Remove ${member.name} from the sprint`}
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {busy ===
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
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {error && (
                <p className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                    {error}
                </p>
            )}

            {adding && !isCompleted && (
                <div className="mt-4 rounded-lg border border-gray-200">
                    <div className="border-b border-gray-200 px-3.5 py-2.5">
                        <div className="relative">
                            <Search
                                size={15}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search the project team by name or id..."
                                className={searchClass}
                            />
                        </div>
                    </div>

                    <div className="max-h-56 overflow-y-auto">
                        {available.length === 0 ? (
                            <p className="px-3.5 py-5 text-center text-sm text-slate-500">
                                {projectMembers.length
                                    ? search
                                        ? "No matching people."
                                        : "Everyone on the project team is already on this sprint."
                                    : "This project has no team yet."}
                            </p>
                        ) : (
                            available.map((person) => (
                                <button
                                    key={person.employee_id}
                                    type="button"
                                    onClick={() => handleAdd(person)}
                                    disabled={Boolean(busy)}
                                    className="flex w-full items-center justify-between gap-3 border-b border-gray-100 px-3.5 py-2.5 text-left transition last:border-b-0 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                                            {initials(person.name)}
                                        </span>

                                        <span className="min-w-0">
                                            <span className="block truncate text-sm text-slate-700">
                                                {person.name}
                                            </span>

                                            <span className="block truncate text-xs text-slate-400">
                                                {person.employee_id}
                                            </span>
                                        </span>
                                    </span>

                                    {busy === person.employee_id ? (
                                        <Loader2
                                            size={15}
                                            className="shrink-0 animate-spin text-blue-500"
                                        />
                                    ) : (
                                        <UserPlus
                                            size={15}
                                            className="shrink-0 text-blue-600"
                                        />
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}
