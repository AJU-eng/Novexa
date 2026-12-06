// src/components/EmployeeProfile/EmploymentSection.jsx

import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  IndianRupee,
  Clock3,
  ShieldCheck,
} from "lucide-react";

import SectionCard from "./SectionCard";


export default function EmploymentSection({ personalDetails }) {
  const employment = [
    {
      icon: BriefcaseBusiness,
      label: "Designation",
      value: personalDetails.desgination_id,
      iconColor: "text-blue-600",
    },
    {
      icon: Building2,
      label: "Department",
      value: personalDetails.department_id,
      iconColor: "text-violet-600",
    },
    {
      icon: CalendarDays,
      label: "Joining Date",
      value: personalDetails.joining_date,
      iconColor: "text-emerald-600",
    },
    {
      icon: Clock3,
      label: "Employment Type",
      value: personalDetails.employment_type,
      iconColor: "text-orange-600",
    },
    {
      icon: IndianRupee,
      label: "Annual Salary",
      value: personalDetails.salary * 12,
      iconColor: "text-pink-600",
    },
    {
      icon: ShieldCheck,
      label: "Reporting Manager",
      value: personalDetails.reporting_manager,
      iconColor: "text-cyan-600",
    },
  ];
  return (
    <SectionCard
      title="Employment Information"
      description="Current employment details."
      icon={<BriefcaseBusiness size={20} />}
    >
      {/* <div className="grid grid-cols-1 gap-3 md:grid-cols-2"> */}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {employment.map((item) => (
          <EmploymentRow key={item.label} {...item} />
        ))}
      </div>
    </SectionCard>
  );
}

function EmploymentRow({
  icon: Icon,
  label,
  value,
  iconColor,
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-all duration-200 hover:border-blue-200 hover:shadow-sm">

      {/* Icon */}
      <div
        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 ${iconColor}`}
      >
        <Icon size={18} />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 overflow-hidden">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {label}
        </p>

        <p
          className="mt-1 text-sm font-semibold text-gray-900 truncate"
          title={value}
        >
          {value}
        </p>
      </div>

    </div>
  );
}