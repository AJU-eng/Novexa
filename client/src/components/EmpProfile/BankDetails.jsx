// BankSection.jsx

import {
  Landmark,
  CreditCard,
  Hash,
  ShieldCheck,
} from "lucide-react";

import SectionCard from "./SectionCard";


export default function BankSection({data}) {
  const bankDetails = [
    {
      icon: Landmark,
      label: "Bank Name",
      value: data.bank_name,
      color: "text-blue-600",
    },
    {
      icon: CreditCard,
      label: "Account Number",
      value: data.acc_no,
      color: "text-emerald-600",
    },
    {
      icon: Hash,
      label: "IFSC Code",
      value: data.ifsc_code,
      color: "text-orange-600",
    },
    {
      icon: ShieldCheck,
      label: "Account Type",
      value: data.acc_type,
      color: "text-violet-600",
    },
  ];
  return (
    <SectionCard
      title="Bank Details"
      description="Employee banking information."
      icon={<Landmark size={20} />}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {bankDetails.map((item) => (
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