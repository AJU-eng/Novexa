import { useMemo, useState } from "react";
import Column from "./Column";
import { BACKLOG_STATUS } from "./tasksApi";
import { buildColumns, groupByColumn } from "./tasksUtils";

export default function Board({
    items = [],
    workTypeNames,
    moving,
    onMove,
}) {
    // The dragged card is held here rather than being read back out of the DOM,
    // so a drop always acts on the card the drag started from even if the list
    // is re-rendered mid-drag.
    const [dragging, setDragging] = useState(null);
    const [overColumn, setOverColumn] = useState("");

    // The work type is an id on the row, so the label is resolved once per load
    // by the page and looked up here.
    const cards = useMemo(
        () =>
            items.map((item) => ({
                ...item,
                workTypeName: workTypeNames?.get(item?.work_type),
            })),
        [items, workTypeNames],
    );

    // Derived from the loaded tasks, so a status that is not one of the board's
    // columns still gets a column of its own instead of a card that cannot be
    // seen.
    const columns = useMemo(() => buildColumns(cards), [cards]);

    const buckets = useMemo(
        () => groupByColumn(cards, columns),
        [cards, columns],
    );

    // Every card's select offers the same columns the board can drop onto, which
    // is the fixed list rather than the columns derived from the data: a card
    // moved out of the catch-all column needs somewhere to go.
    const statusOptions = useMemo(
        () =>
            columns.filter((column) => !column.readOnly).map((c) => c.status),
        [columns],
    );

    const handleDrop = (status) => {
        const item = dragging;

        setDragging(null);
        setOverColumn("");

        if (!item || item.status === status) return;

        onMove?.(item, status);
    };

    const clearDrag = () => {
        setDragging(null);
        setOverColumn("");
    };

    return (
        <div className="mt-5 overflow-x-auto pb-2">
            <div className="flex items-start gap-4">
                {columns.map((column) => (
                    <Column
                        key={column.status}
                        column={column}
                        items={buckets.get(column.status) || []}
                        statusOptions={
                            statusOptions.length
                                ? statusOptions
                                : BACKLOG_STATUS
                        }
                        moving={moving}
                        isOver={overColumn === column.status}
                        onDragEnter={setOverColumn}
                        onDragLeave={(status) =>
                            setOverColumn((current) =>
                                current === status ? "" : current,
                            )
                        }
                        onDrop={handleDrop}
                        onCardDragStart={setDragging}
                        onCardDragEnd={clearDrag}
                        onMove={onMove}
                    />
                ))}
            </div>
        </div>
    );
}
