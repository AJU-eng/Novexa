// src/utils/attendanceTime.js

import * as dayLabel from "./dayLabel";

// Punches are stored in UTC. The punch card sends
// `new Date().toISOString()`, and the column is TIMESTAMP in a database running
// on GMT, so a 17:48 punch is stored as 11:48. The instant is therefore parsed
// as UTC and rendered in the office time zone, which is what makes the log show
// 05:48 PM. Reading the stored number as if it were already office time is what
// makes it show 11:48 AM instead.

// The one place the office zone is defined, so a screen cannot pick a different
// zone from the one the averages are computed in.
const OFFICE_TIMEZONE = "Asia/Kolkata";

const isZoned = (text) => /(?:Z|[+-]\d{2}:?\d{2})$/.test(text);

// Turns any of the shapes a punch arrives in into the instant it represents.
const punchInstant = (value) => {
  // Grouping a day turns the server's strings into Dates, and those Dates are
  // then handed back to the formatters.
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const raw =
    value && typeof value === "object" && "String" in value
      ? value.Valid
        ? value.String
        : null
      : value;

  if (raw == null) return null;

  const text = String(raw).trim();

  if (!text) return null;

  // The driver sends "2026-09-07T06:56:21Z" and the log endpoint casts to text
  // and sends "2026-09-07 06:56:21". Both are UTC, so the missing marker is put
  // back before parsing.
  const parsed = new Date(text.replace(" ", "T") + (isZoned(text) ? "" : "Z"));

  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const zonedParts = (date, options) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: OFFICE_TIMEZONE, ...options })
    .formatToParts(date)
    .reduce((acc, part) => ({ ...acc, [part.type]: part.value }), {});

// Minutes since midnight **in the office zone**. This is the shape the
// early/on-time/late rule and the average login time both need: averaging full
// timestamps would let the spread in dates drown out the spread in times, and
// reading the hours off the Date would use the browser's zone rather than the
// office's.
const punchMinutes = (value) => {
  const parsed = punchInstant(value);

  if (!parsed) return null;

  const parts = zonedParts(parsed, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  return Number(parts.hour) * 60 + Number(parts.minute);
};

const formatPunchTime = (value, options = {}) => {
  const parsed = punchInstant(value);

  if (!parsed) return "--";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: OFFICE_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    ...options,
  }).format(parsed);
};

// Renders a minutes-past-midnight figure as a clock time. Kept separate from
// formatPunchTime because an average is not an instant: building a throwaway
// Date to format it would drag the value through another zone conversion.
const formatMinutesOfDay = (minutes) => {
  if (minutes == null) return "--";

  const wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(wrapped / 60);
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  return `${hours12}:${String(wrapped % 60).padStart(2, "0")} ${suffix}`;
};

const workedHours = (checkIn, checkOut) => {
  const start = punchInstant(checkIn);
  const end = punchInstant(checkOut);

  if (!start || !end) return null;

  const hours = (end - start) / (1000 * 60 * 60);

  return hours > 0 ? hours : null;
};

// A punch pair can be seconds apart, which is not worth showing as "0.0h".
const formatHours = (hours) => {
  if (hours == null) return "--";

  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m`;

  return `${hours.toFixed(1)}h`;
};

// attendance_date is a plain day, and the driver hands it over as a timestamp at
// midnight, which a browser behind UTC would render as the day before. The day
// formatting therefore lives in dayLabel.js and never goes through a Date's
// timezone maths. It is re-exported here so the attendance components keep
// importing it from the module they already use.
const parseDayOnly = dayLabel.parseDayOnly;

const formatPunchDay = (value, options = {}) => {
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

// The log endpoint answers one row per calendar day from the joining date
// onwards, and a day can still hold more than one punch (leave the desk, come
// back), so rows are collapsed per day the same way the company-wide attendance
// view does it: first punch in, last punch out. The server's own verdict decides
// absence, because a day with no punches and a day that is still open look the
// same from the punch columns alone.
const groupPunchesByDay = (entries) => {
  const days = new Map();

  for (const entry of entries ?? []) {
    const key = String(entry?.date ?? "")
      .trim()
      .slice(0, 10);

    if (!key) continue;

    const inAt = punchInstant(entry.check_in);
    const outAt = punchInstant(entry.check_out);
    const day = days.get(key) ?? {
      date: key,
      firstIn: null,
      lastOut: null,
      punches: 0,
      absent: false,
    };

    if (inAt) {
      day.firstIn = day.firstIn
        ? new Date(Math.min(day.firstIn, inAt))
        : inAt;
    }

    if (outAt) {
      day.lastOut = day.lastOut
        ? new Date(Math.max(day.lastOut, outAt))
        : outAt;
    }

    day.punches += 1;

    if (String(entry?.status ?? "").toUpperCase() === "ABSENT") {
      day.absent = true;
    }

    days.set(key, day);
  }

  return [...days.values()]
    .map((day) => {
      const hours = day.absent ? null : workedHours(day.firstIn, day.lastOut);
      const open = !day.absent && Boolean(day.firstIn) && !day.lastOut;

      return { ...day, open, hours };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
};

const summarisePunchDays = (days) => {
  const now = new Date();

  let hoursThisMonth = 0;
  let daysThisMonth = 0;
  let absent = 0;
  let open = 0;

  for (const day of days) {
    if (day.absent) absent += 1;
    else if (day.open) open += 1;

    const parsed = parseDayOnly(day.date);
    const inMonth =
      parsed &&
      parsed.getFullYear() === now.getFullYear() &&
      parsed.getMonth() === now.getMonth();

    if (!inMonth || day.hours == null) continue;

    hoursThisMonth += day.hours;
    daysThisMonth += 1;
  }

  return {
    days: days.length,
    absent,
    open,
    present: days.length - absent,
    hoursThisMonth,
    // Left as a number so the caller can run it through formatHours, which
    // renders a sub-hour average as "1m" rather than rounding it down to "0.0h".
    averageHours: daysThisMonth > 0 ? hoursThisMonth / daysThisMonth : null,
  };
};

export {
  OFFICE_TIMEZONE,
  formatHours,
  formatMinutesOfDay,
  formatPunchDay,
  formatPunchTime,
  groupPunchesByDay,
  parseDayOnly,
  punchInstant,
  punchMinutes,
  summarisePunchDays,
  workedHours,
};
