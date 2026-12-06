import { Clock3, GripVertical, Layers, Loader2 } from "lucide-react";
import { timeAgo } from "../backlog/backlogUtils";

const selectClass =
    "h-8 w-full appearance-none rounded-md border border-gray-200 bg-white pl-2 pr-7 text-xs text-slate-600 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";

export default function TaskCard({
    item,
    tone,
    statusOptions = [],
    moving = false,
    readOnly = false,
    onDragStart,
    onDragEnd,
    onMove,
}) {
    const handleDragStart = (event) => {
        // Firefox will not start a drag unless some data is set, and the id is
        // what identifies the card if the drop is handled outside React.
        event.dataTransfer.setData("text/plain", item?.id || "");
        event.dataTransfer.effectAllowed = "move";

        onDragStart?.(item);
    };

    return (
        <article
            draggable={!moving && !readOnly}
            onDragStart={handleDragStart}
            onDragEnd={() => onDragEnd?.(item)}
            className={`group rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition ${
                moving
                    ? "cursor-wait opacity-60"
                    : readOnly
                      ? "cursor-default"
                      : "cursor-grab hover:border-blue-300 hover:shadow-md active:cursor-grabbing"
            }`}
        >
            <div className="flex items-start gap-2">
                {!readOnly && (
                    <GripVertical
                        size={15}
                        className="mt-0.5 shrink-0 text-gray-300 transition group-hover:text-gray-400"
                    />
                )}

                <p className="min-w-0 flex-1 text-sm font-medium leading-snug text-slate-900">
                    {item?.title}
                </p>

                {moving && (
                    <Loader2
                        size={14}
                        className="mt-0.5 shrink-0 animate-spin text-blue-500"
                    />
                )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                    <Layers size={12} className="shrink-0 text-indigo-400" />

                    <span className="truncate">
                        {item?.workTypeName || "Untyped"}
                    </span>
                </span>

                <span className="inline-flex items-center gap-1">
                    <Clock3 size={12} className="shrink-0" />

                    <span>{timeAgo(item?.updated_at)}</span>
                </span>
            </div>

            {/* The board is dragged, but a card still has to be movable on a
                touch screen and by keyboard, so the column is also a select.
                Hidden while the card sits in the catch-all column, which is not
                a column a task can be put back into. */}
            {!readOnly && (
                <div className="relative mt-2.5">
                    <select
                        value={item?.status || ""}
                        disabled={moving}
                        aria-label={`Status of ${item?.title}`}
                        onChange={(event) =>
                            onMove?.(item, event.target.value)
                        }
                        className={selectClass}
                    >
                        {statusOptions.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>

                    <span
                        aria-hidden
                        className={`pointer-events-none absolute right-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full ${tone.dot}`}
                    />
                </div>
            )}
        </article>
    );
}
