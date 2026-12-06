import { Inbox } from "lucide-react";
import TaskCard from "./TaskCard";
import { columnToneFor } from "./tasksUtils";

export default function Column({
    column,
    items = [],
    statusOptions = [],
    moving,
    isOver = false,
    onDragEnter,
    onDragLeave,
    onDrop,
    onCardDragStart,
    onCardDragEnd,
    onMove,
}) {
    const tone = columnToneFor(column?.status);

    const readOnly = Boolean(column?.readOnly);

    // The drop target is the whole column body, so the highlight has to survive
    // the pointer crossing a card on its way in. Drag leave also fires when the
    // pointer moves between the column's own children, so a leave that lands
    // inside this element is ignored rather than treated as leaving the column.
    const handleDragLeave = (event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;

        onDragLeave?.(column?.status);
    };

    return (
        <section
            onDragOver={
                readOnly ? undefined : (event) => event.preventDefault()
            }
            onDragEnter={
                readOnly ? undefined : () => onDragEnter?.(column?.status)
            }
            onDragLeave={readOnly ? undefined : handleDragLeave}
            onDrop={
                readOnly
                    ? undefined
                    : (event) => {
                          event.preventDefault();

                          onDrop?.(column?.status);
                      }
            }
            className={`flex w-[17rem] shrink-0 flex-col rounded-xl border bg-slate-50 transition sm:w-[18rem] ${
                isOver
                    ? `border-blue-400 ring-2 ${tone.ring} ring-offset-1`
                    : "border-gray-200"
            } ${readOnly ? "border-dashed" : ""}`}
        >
            <header className="flex items-center justify-between gap-2 border-b border-gray-200 px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-2">
                    <span
                        className={`h-2 w-2 shrink-0 rounded-full ${tone.dot}`}
                    />

                    <h3
                        className={`truncate text-sm font-semibold ${tone.head}`}
                    >
                        {column?.status}
                    </h3>
                </div>

                <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${tone.chip}`}
                >
                    {items.length}
                </span>
            </header>

            <div className="flex min-h-32 flex-1 flex-col gap-2.5 p-3">
                {items.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 py-8 text-center">
                        <Inbox size={18} className="text-slate-300" />

                        <p className="mt-1.5 text-xs text-slate-400">
                            {readOnly
                                ? "No tasks with this status."
                                : "Drop a task here."}
                        </p>
                    </div>
                ) : (
                    items.map((item) => (
                        <TaskCard
                            key={item.id}
                            item={item}
                            tone={tone}
                            statusOptions={statusOptions}
                            moving={Boolean(moving?.has(item.id))}
                            readOnly={readOnly}
                            onDragStart={onCardDragStart}
                            onDragEnd={onCardDragEnd}
                            onMove={onMove}
                        />
                    ))
                )}
            </div>
        </section>
    );
}
