import { Loader, Mail, Phone, Users } from "lucide-react";
import { initials } from "../../project/projectUtils";

export default function ProjectTeamCard({ members = [], loading, project }) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-950">Project Team</h2>

                <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
                    <Users size={12} />
                    {members.length} member{members.length === 1 ? "" : "s"}
                </span>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-6">
                    <Loader size={18} className="animate-spin text-slate-400" />
                </div>
            ) : members.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                    No team assigned to {project?.name || "this project"} yet.
                </p>
            ) : (
                <ul className="mt-4 space-y-3">
                    {members.map((member) => (
                        <li
                            key={member.employee_id}
                            className="flex items-center gap-3"
                        >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                                {initials(member.name)}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                    {member.name}
                                </p>

                                <p className="truncate text-[11px] text-slate-500">
                                    {member.designation || member.department || "Team member"}
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                                {member.email && (
                                    <a
                                        href={`mailto:${member.email}`}
                                        title={member.email}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                                    >
                                        <Mail size={14} />
                                    </a>
                                )}

                                {member.phone_number && (
                                    <a
                                        href={`tel:${member.phone_number}`}
                                        title={member.phone_number}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                                    >
                                        <Phone size={14} />
                                    </a>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
