// src/components/EmployeeProfile/SectionCard.jsx

export default function SectionCard({
  title,
  description,
  icon,
  children,
  className = "",
}) {
  return (
    <section
      className={`
        rounded-3xl
        border border-slate-200/70
        bg-white
        shadow-sm
        transition-all duration-300
        hover:shadow-lg
        ${className}
      `}
    >
      {/* Header */}
      <div className="flex items-start gap-4 p-6">

        {/* Icon */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          {icon}
        </div>

        {/* Title */}
        <div className="flex-1">

          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-sm text-slate-500">
              {description}
            </p>
          )}

        </div>

      </div>

      {/* Divider */}

      <div className="border-t border-slate-100" />

      {/* Body */}

      <div className="p-6">
        {children}
      </div>
    </section>
  );
}