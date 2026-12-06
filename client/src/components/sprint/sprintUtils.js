export const statusStyles = {
    Planned: "bg-slate-100 text-slate-700",
    Active: "bg-blue-100 text-blue-700",
    Completed: "bg-emerald-100 text-emerald-700",
};

export const statusDotStyles = {
    Planned: "bg-slate-400",
    Active: "bg-blue-500",
    Completed: "bg-emerald-500",
};

export const priorityStyles = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-amber-100 text-amber-700",
    High: "bg-red-100 text-red-700",
};

export const priorityDotStyles = {
    Low: "bg-slate-400",
    Medium: "bg-amber-500",
    High: "bg-red-500",
};

// Sprint dates arrive as YYYY-MM-DD strings, which new Date() would read as UTC
// midnight and then render off by a day in a negative offset. Splitting the
// parts keeps the displayed day the same as the stored one.
export const formatDate = (value) => {
    if (!value) return "—";

    const [year, month, day] = String(value).slice(0, 10).split("-");

    if (!year || !month || !day) return "—";

    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        },
    );
};

// Whole days between a sprint's start and end, for the duration column. Both
// ends are optional, so anything missing reports a dash rather than a guess.
export const durationInDays = (startDate, endDate) => {
    if (!startDate || !endDate) return "—";

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return "—";
    }

    const days = Math.round((end - start) / 86400000) + 1;

    return days > 0 ? `${days} ${days === 1 ? "day" : "days"}` : "—";
};

// Groups sprints by project id, preserving the order the projects were given
// in, so the table can render a per-project sequence of sprint numbers.
export const groupByProject = (sprints) => {
    const groups = new Map();

    (sprints || []).forEach((sprint) => {
        if (!sprint?.project_id) return;

        if (!groups.has(sprint.project_id)) groups.set(sprint.project_id, []);

        groups.get(sprint.project_id).push(sprint);
    });

    groups.forEach((items) => {
        items.sort((a, b) => (a.sprint_number || 0) - (b.sprint_number || 0));
    });

    return groups;
};
