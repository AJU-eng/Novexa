import { BACKLOG_STATUS } from "./tasksApi";

// Column accents. The board has five fixed columns and a sixth catch-all for
// anything the stored statuses do not name, so the tones are held here rather
// than derived from a class name that Tailwind would have to find in a literal.
const columnTones = {
    Pending: {
        chip: "bg-slate-100 text-slate-700",
        dot: "bg-slate-400",
        head: "text-slate-600",
        ring: "ring-slate-300",
    },
    "In Progress": {
        chip: "bg-blue-100 text-blue-700",
        dot: "bg-blue-500",
        head: "text-blue-700",
        ring: "ring-blue-400",
    },
    "In Review": {
        chip: "bg-amber-100 text-amber-700",
        dot: "bg-amber-500",
        head: "text-amber-700",
        ring: "ring-amber-400",
    },
    Completed: {
        chip: "bg-emerald-100 text-emerald-700",
        dot: "bg-emerald-500",
        head: "text-emerald-700",
        ring: "ring-emerald-400",
    },
    "On Hold": {
        chip: "bg-orange-100 text-orange-700",
        dot: "bg-orange-500",
        head: "text-orange-700",
        ring: "ring-orange-400",
    },
};

const otherTone = {
    chip: "bg-gray-100 text-gray-700",
    dot: "bg-gray-400",
    head: "text-gray-600",
    ring: "ring-gray-300",
};

// The catch-all column for a status the board does not name. Rows written
// before the status was restricted can still hold one, and dropping them
// silently would make a task disappear from the board with no way to see it went
// missing.
export const OTHER_COLUMN = "Other";

export const columnToneFor = (status) =>
    columnTones[status] || otherTone;

// The board's columns, in flow order. Built from the same list the backlog form
// offers and the API accepts, so a column can never be something the server
// would refuse a move to.
//
// Anything already in the loaded data that is not on that list gets the read
// only catch-all column at the end.
export const buildColumns = (items = []) => {
    const columns = BACKLOG_STATUS.map((status) => ({
        status,
        readOnly: false,
    }));

    const known = new Set(BACKLOG_STATUS);

    const strays = [
        ...new Set(
            items
                .map((item) => item?.status)
                .filter((status) => status && !known.has(status)),
        ),
    ].sort();

    return [
        ...columns,
        ...strays.map((status) => ({ status, readOnly: true })),
    ];
};

// Splits the board's tasks into one bucket per column, so every column renders
// from the same shape and an empty one is an empty list rather than missing.
export const groupByColumn = (items = [], columns = []) => {
    const buckets = new Map(
        columns.map((column) => [column.status, []]),
    );

    items.forEach((item) => {
        const key = buckets.has(item?.status)
            ? item.status
            : OTHER_COLUMN;

        if (!buckets.has(key)) buckets.set(key, []);

        buckets.get(key).push(item);
    });

    return buckets;
};

// Orders a project's sprints the way they were numbered, newest last, so the
// picker reads as a sequence rather than an arbitrary list.
export const sortSprints = (sprints = []) =>
    [...sprints].sort(
        (a, b) =>
            (a?.sprint_number || 0) - (b?.sprint_number || 0) ||
            String(a?.name || "").localeCompare(String(b?.name || "")),
    );

// The sprint to open on when the board first loads: the one being worked on
// right now, otherwise the next one planned, otherwise the most recent. A
// completed sprint is deliberately last, since opening a board on closed work
// hides everything still to do.
export const preferredSprint = (sprints = []) => {
    if (sprints.length === 0) return null;

    const ordered = sortSprints(sprints);

    const byStatus = (status) => ordered.filter((s) => s?.status === status);

    return (
        byStatus("Active")[0] || byStatus("Planned")[0] || ordered[0]
    );
};
