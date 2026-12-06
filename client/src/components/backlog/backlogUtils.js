export const statusStyles = {
    Pending: "bg-slate-100 text-slate-700",
    "In Progress": "bg-blue-100 text-blue-700",
    "In Review": "bg-amber-100 text-amber-700",
    Completed: "bg-emerald-100 text-emerald-700",
    "On Hold": "bg-orange-100 text-orange-700",
};

export const statusDotStyles = {
    Pending: "bg-slate-400",
    "In Progress": "bg-blue-500",
    "In Review": "bg-amber-500",
    Completed: "bg-emerald-500",
    "On Hold": "bg-orange-500",
};

export const formatDateTime = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const timeAgo = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    const seconds = Math.round((Date.now() - date.getTime()) / 1000);

    if (seconds < 60) return "just now";

    const minutes = Math.round(seconds / 60);

    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.round(minutes / 60);

    if (hours < 24) return `${hours}h ago`;

    const days = Math.round(hours / 24);

    if (days < 30) return `${days}d ago`;

    return formatDateTime(value);
};

// The read endpoints hand back raw ids, so the labels are resolved once here
// and reused by the table, the filters and the stats cards.
export const buildLookup = (items, key = "name") => {
    const lookup = new Map();

    items.forEach((item) => {
        if (item?.id) lookup.set(item.id, item[key] || item.id);
    });

    return lookup;
};
