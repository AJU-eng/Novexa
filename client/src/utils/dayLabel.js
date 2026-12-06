// src/utils/dayLabel.js

// A plain calendar day, "2026-09-07", is not an instant. Handing one to `new
// Date` treats it as UTC midnight, which a browser west of Greenwich renders as
// the day before, so these read the parts straight off the string instead.

// Turns a plain day, or a timestamp that starts with one, into a local Date
// that really is that calendar day.
const parseDayOnly = (value) => {
  const parts = String(value ?? "")
    .trim()
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const formatDayLabel = (value, options = {}) => {
  const parsed = parseDayOnly(value);

  return parsed
    ? parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...options,
      })
    : value || "--";
};

export { formatDayLabel, parseDayOnly };
