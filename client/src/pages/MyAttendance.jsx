// src/pages/MyAttendance.jsx

import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CalendarCheck, ChevronLeft, ChevronRight, LogIn, LogOut, Timer, UserCheck, UserX } from "lucide-react";

import { getEmployeeAttendanceLog } from "../redux/slices/user/userThunk";
import {
  formatHours,
  formatPunchDay,
  formatPunchTime,
  groupPunchesByDay,
  summarisePunchDays,
} from "../utils/attendanceTime";

const PAGE_SIZE = 10;

export default function MyAttendance() {
  const dispatch = useDispatch();
  const employee = useSelector((state) => state.auth.user.data);
  const entries = useSelector((state) => state.user.attendanceLog);
  const loading = useSelector((state) => state.user.loading);

  const employeeId = employee?.Id;
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (employeeId) {
      dispatch(getEmployeeAttendanceLog(employeeId));
    }
  }, [dispatch, employeeId]);

  const days = useMemo(
    () => groupPunchesByDay(entries),
    [entries],
  );

  const stats = useMemo(() => summarisePunchDays(days), [days]);

  const pageCount = Math.max(1, Math.ceil(days.length / PAGE_SIZE));

  // Clamped while rendering rather than corrected in an effect: a new month of
  // punches can shorten the list under the reader, and this keeps the view off a
  // page that no longer exists without a second render pass.
  const current = Math.min(Math.max(page, 1), pageCount);
  const rows = days.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const goTo = (next) => setPage(Math.min(Math.max(next, 1), pageCount));

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 lg:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Attendance
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            My Attendance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Every day since you joined, newest first. A day with no punch is
            marked absent.
          </p>
        </div>

        <p className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
          {employeeId ?? "--"}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          icon={<CalendarCheck size={18} />}
          label="Days"
          value={loading ? "--" : stats.days}
        />

        <StatTile
          icon={<UserCheck size={18} />}
          label="Present"
          value={loading ? "--" : stats.present}
          tone="emerald"
        />

        <StatTile
          icon={<UserX size={18} />}
          label="Absent"
          value={loading ? "--" : stats.absent}
          tone={stats.absent > 0 ? "rose" : "slate"}
        />

        <StatTile
          icon={<Timer size={18} />}
          label="Hours this month"
          value={loading ? "--" : formatHours(stats.hoursThisMonth)}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr className="text-left">
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Date
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Punch in
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Punch out
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Hours
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-12 text-center text-sm text-slate-500"
                >
                  {loading
                    ? "Loading your attendance..."
                    : "No attendance yet. Days start counting from your joining date."}
                </td>
              </tr>
            ) : (
              rows.map((day) => <PunchRow key={day.date} day={day} />)
            )}
          </tbody>
        </table>

        {days.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-medium text-slate-700">
                {(current - 1) * PAGE_SIZE + 1}–
                {(current - 1) * PAGE_SIZE + rows.length}
              </span>{" "}
              of <span className="font-medium text-slate-700">{days.length}</span>{" "}
              {days.length === 1 ? "day" : "days"}
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goTo(current - 1)}
                disabled={current === 1}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>

              {pageNumbers(current, pageCount).map((entry, index) =>
                entry === null ? (
                  <span key={`gap-${index}`} className="px-1 text-slate-400">
                    ...
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => goTo(entry)}
                    className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm transition ${
                      entry === current
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {entry}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() => goTo(current + 1)}
                disabled={current === pageCount}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PunchRow({ day }) {
  const status = day.absent ? "absent" : day.open ? "open" : "complete";

  const styles = {
    absent: "bg-rose-100 text-rose-700",
    open: "bg-amber-100 text-amber-700",
    complete: "bg-emerald-100 text-emerald-700",
  };

  const labels = {
    absent: "Absent",
    open: "In progress",
    complete: "Complete",
  };

  return (
    <tr className="border-t border-slate-100 transition hover:bg-slate-50">
      <td className="px-4 py-3">
        <p className="text-sm font-medium text-slate-900">
          {formatPunchDay(day.date, { weekday: "short" })}
        </p>

        {day.punches > 1 && (
          <p className="mt-0.5 text-xs text-slate-500">
            {day.punches} punches
          </p>
        )}
      </td>

      <td className="px-4 py-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <LogIn size={14} className="text-emerald-500" />
          {formatPunchTime(day.firstIn)}
        </span>
      </td>

      <td className="px-4 py-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <LogOut size={14} className="text-rose-400" />
          {day.open ? "Still in" : formatPunchTime(day.lastOut)}
        </span>
      </td>

      <td className="px-4 py-3 text-sm tabular-nums text-slate-600">
        {formatHours(day.hours)}
      </td>

      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}
        >
          {labels[status]}
        </span>
      </td>
    </tr>
  );
}

function StatTile({ icon, label, value, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    slate: "bg-slate-100 text-slate-500",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}
      >
        {icon}
      </div>

      <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}

// Windowed page numbers: first, last, and a run around the current page, with a
// gap where the rest is skipped.
function pageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set([1, total, current, current - 1, current + 1]);

  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2)
    [total - 1, total - 2, total - 3].forEach((page) => pages.add(page));

  const sorted = [...pages].filter((page) => page >= 1).sort((a, b) => a - b);

  return sorted.reduce((acc, page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) acc.push(null);

    acc.push(page);

    return acc;
  }, []);
}
