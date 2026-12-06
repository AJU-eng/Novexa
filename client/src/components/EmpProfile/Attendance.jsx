// src/components/EmployeeProfile/AttendanceSection.jsx

import { useMemo, useState } from "react";
import { CalendarCheck, LogIn, LogOut, Timer, UserX } from "lucide-react";

import SectionCard from "./SectionCard";
import {
  formatHours,
  formatPunchDay,
  formatPunchTime,
  groupPunchesByDay,
  summarisePunchDays,
} from "../../utils/attendanceTime";

const PREVIEW_DAYS = 7;

const dayLabel = (value) =>
  formatPunchDay(value, { weekday: "short", month: "short" });

export default function AttendanceSection({ entries, loading }) {
  const [expanded, setExpanded] = useState(false);

  const log = useMemo(() => groupPunchesByDay(entries), [entries]);

  const stats = useMemo(() => summarisePunchDays(log), [log]);

  const visible = expanded ? log : log.slice(0, PREVIEW_DAYS);
  const hidden = log.length - visible.length;

  return (
    <SectionCard
      title="Attendance"
      description="Every day since joining, with days that have no punch marked absent."
      icon={<CalendarCheck size={20} />}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          icon={<CalendarCheck size={18} />}
          label="Days"
          value={loading ? "--" : stats.days}
        />

        <StatTile
          icon={<Timer size={18} />}
          label="Hours this month"
          value={loading ? "--" : formatHours(stats.hoursThisMonth)}
        />

        <StatTile
          icon={<Timer size={18} />}
          label="Average day"
          value={loading ? "--" : formatHours(stats.averageHours)}
        />

        <StatTile
          icon={<UserX size={18} />}
          label="Absent"
          value={loading ? "--" : stats.absent}
          tone={stats.absent > 0 ? "rose" : "slate"}
        />
      </div>

      {log.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
          No attendance yet. Days start counting from this employee&apos;s
          joining date.
        </p>
      ) : (
        <>
          <ul className="mt-6 space-y-2">
            {visible.map((day) => (
              <DayRow key={day.date} day={day} />
            ))}
          </ul>

          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="mt-4 w-full rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-slate-50 hover:text-blue-600"
            >
              Show {hidden} earlier {hidden === 1 ? "day" : "days"}
            </button>
          )}
        </>
      )}
    </SectionCard>
  );
}

function StatTile({ icon, label, value, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-500",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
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

function DayRow({ day }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:border-blue-200 hover:shadow-sm">
      <div className="min-w-[10rem] flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-slate-900">
            {dayLabel(day.date)}
          </p>

          {day.punches > 1 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              {day.punches} punches
            </span>
          )}
        </div>

        <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <LogIn size={13} className="text-emerald-500" />
            {formatPunchTime(day.firstIn)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <LogOut size={13} className="text-rose-400" />
            {day.open ? "Still in" : formatPunchTime(day.lastOut)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium tabular-nums text-slate-600">
          {formatHours(day.hours)}
        </span>

        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
            day.absent
              ? "bg-rose-100 text-rose-700"
              : day.open
                ? "bg-amber-100 text-amber-700"
                : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {day.absent ? "Absent" : day.open ? "In progress" : "Complete"}
        </span>
      </div>
    </li>
  );
}
