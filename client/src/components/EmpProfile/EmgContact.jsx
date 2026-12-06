// src/components/EmployeeProfile/EmergencyContactSection.jsx

import {
  ShieldAlert,
  User,
  Phone,
  PhoneCall,
  Droplets,
  Flag,
} from "lucide-react";

import SectionCard from "./SectionCard";


export default function EmergencyContactSection({data}) {
  console.log(data,'it is here');
  
  const emergencyContact = [
    {
      icon: User,
      label: "Contact Name",
      value: data.contact_name,
      iconColor: "text-blue-600",
    },
    {
      icon: Phone,
      label: "Primary Contact",
      value: data.contact_number,
      iconColor: "text-emerald-600",
    },
    {
      icon: PhoneCall,
      label: "Alternate Contact",
      value: data.alt_number,
      iconColor: "text-orange-600",
    },
    {
      icon: Droplets,
      label: "Blood Group",
      value: data.blood_group,
      iconColor: "text-red-600",
    },
    {
      icon: Flag,
      label: "Nationality",
      value: data.nationality,
      iconColor: "text-violet-600",
    },
  ];
  return (
    <SectionCard
      title="Emergency Contact"
      description="Emergency contact and medical information."
      icon={<ShieldAlert size={20} />}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {emergencyContact.map((item) => (
          <EmergencyRow key={item.label} {...item} />
        ))}
      </div>
    </SectionCard>
  );
}

function EmergencyRow({
  icon: Icon,
  label,
  value,
  iconColor,
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-all duration-200 hover:border-blue-200 hover:shadow-sm">

      {/* Icon */}
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 ${iconColor}`}
      >
        <Icon size={18} />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">

        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {label}
        </p>

        <p className="mt-1 truncate text-sm font-semibold text-gray-900">
          {value}
        </p>

      </div>

    </div>
  );
}