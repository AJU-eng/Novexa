// TaxSection.jsx

import {
  BadgeCheck,
  Shield,
} from "lucide-react";

import SectionCard from "./SectionCard";


export default function TaxSection({data}) {
  const taxes = [
    {
      icon: BadgeCheck,
      label: "UAN Number",
      value: data.uan_no,
      color: "text-blue-600",
    },
    {
      icon: Shield,
      label: "ESIC Number",
      value: data.esic_no,
      color: "text-red-600",
    },
  ];
  return (
    <SectionCard
      title="Tax Compliance"
      description="Government statutory information."
      icon={<Shield size={20} />}
    >
      <div className="grid grid-cols-1 gap-3">

        {taxes.map((item) => (
          <Row key={item.label} {...item} />
        ))}

      </div>
    </SectionCard>
  );
}

function Row({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-blue-200 hover:shadow-sm transition">

      <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 ${color}`}>
        <Icon size={18}/>
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-gray-500">
          {label}
        </p>

        <p className="mt-1 text-sm font-semibold text-gray-900">
          {value}
        </p>
      </div>

    </div>
  );
}