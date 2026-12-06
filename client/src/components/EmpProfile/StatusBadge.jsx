// src/components/EmployeeProfile/StatusBadge.jsx

import {
  CheckCircle2,
  Clock3,
  PauseCircle,
  XCircle,
} from "lucide-react";

export default function StatusBadge({ status = "Active" }) {
  const variants = {
    Active: {
      icon: <CheckCircle2 size={15} />,
      className:
        "bg-emerald-500/15 text-emerald-400 border border-emerald-400/20",
    },

    Inactive: {
      icon: <XCircle size={15} />,
      className:
        "bg-red-500/15 text-red-400 border border-red-400/20",
    },

    "On Leave": {
      icon: <PauseCircle size={15} />,
      className:
        "bg-amber-500/15 text-amber-300 border border-amber-400/20",
    },

    Probation: {
      icon: <Clock3 size={15} />,
      className:
        "bg-sky-500/15 text-sky-300 border border-sky-400/20",
    },
  };

  const current = variants[status] || variants.Active;

  return (
    <div
      className={`
        inline-flex items-center gap-2
        rounded-full
        px-4 py-2
        text-sm
        font-medium
        backdrop-blur-sm
        ${current.className}
      `}
    >
      {current.icon}

      <span>{status}</span>
    </div>
  );
}