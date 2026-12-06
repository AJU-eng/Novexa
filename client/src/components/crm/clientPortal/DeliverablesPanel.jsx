import DeliverableItem from "./DeliverableItem";

export default function DeliverablesPanel({ deliverables = [], workTypeNames, project }) {
    const total = deliverables.length;
    const done = deliverables.filter((item) => item?.status === "Completed").length;

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-start justify-between border-b border-slate-100 px-4 py-4">
                <div>
                    <h2 className="text-sm font-bold text-slate-950">
                        Sprint Deliverables &amp; Features
                    </h2>

                    <p className="mt-1 text-[11px] text-slate-500">
                        {project?.name
                            ? `Backlog items tracked against ${project.name}.`
                            : "Backlog items tracked against this project."}
                    </p>
                </div>

                <span className="rounded-md bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                    {done}/{total} Delivered
                </span>
            </div>

            {total === 0 ? (
                <p className="p-6 text-center text-xs text-slate-500">
                    No backlog items for this project yet.
                </p>
            ) : (
                <div>
                    {deliverables.map((item) => (
                        <DeliverableItem
                            key={item.id}
                            title={item.title}
                            status={item.status}
                            workType={workTypeNames?.get(item.work_type)}
                            sprintNumber={item.sprint_number}
                            updatedAt={item.updated_at}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
