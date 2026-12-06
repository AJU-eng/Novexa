const DATE_ONLY = /^\d{4}-\d{2}-\d{2}/;

const toDate = (value) => {
    if (!value) return null;

    const raw = typeof value === "string" ? value.trim() : value;

    if (!raw) return null;

    if (raw instanceof Date) {
        return Number.isNaN(raw.getTime()) ? null : raw;
    }

    // A bare "YYYY-MM-DD" is parsed as UTC midnight by Date, which shifts the
    // day backwards for negative UTC offsets. Split it and build a local date.
    if (typeof raw === "string" && DATE_ONLY.test(raw)) {
        const [year, month, day] = raw.slice(0, 10).split("-").map(Number);
        const local = new Date(year, month - 1, day);

        return Number.isNaN(local.getTime()) ? null : local;
    }

    const parsed = new Date(raw);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const formatDate = (value) => {
    const date = toDate(value);

    if (!date) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export const isOverdue = (project) => {
    const deadline = toDate(project?.expectedDead_line);

    if (!deadline) return false;

    if (["Completed", "Cancelled"].includes(project?.status)) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return deadline < today;
};

export const daysLeft = (value) => {
    const date = toDate(value);

    if (!date) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.round((date - today) / 86400000);
};

export const initials = (name = "") =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "?";

export const formatCurrency = (value) => {
    const amount = Number(value);

    if (!Number.isFinite(amount)) return "—";

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);
};
