// src/components/EmployeeProfile/InfoTile.jsx

import { ChevronRight } from "lucide-react";

export default function InfoTile({
  icon,
  label,
  value,
  subtitle,
  fullWidth = false,
  clickable = false,
}) {
  return (
    <div
      className={`
        group relative overflow-hidden
        rounded-2xl border border-slate-200
        bg-gradient-to-br from-white to-slate-50
        p-5
        transition-all duration-300
        hover:-translate-y-1
        hover:border-blue-200
        hover:shadow-lg
        ${fullWidth ? "col-span-2" : ""}
      `}
    >
      {/* Decorative Glow */}
      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-100 opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-60" />

      <div className="relative flex items-start justify-between">

        {/* Left */}
        <div className="flex gap-4">

          {/* Icon */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-colors duration-300 group-hover:bg-blue-600 group-hover:text-white">
            {icon}
          </div>

          {/* Text */}
          <div>

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {label}
            </p>

            <h4 className="mt-1 text-[15px] font-semibold leading-6 text-slate-900">
              {value}
            </h4>

            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">
                {subtitle}
              </p>
            )}

          </div>

        </div>

        {/* Arrow */}

        {clickable && (
          <ChevronRight
            size={18}
            className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
          />
        )}

      </div>

    </div>
  );
}