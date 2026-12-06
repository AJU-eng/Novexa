import {
  Users,
  UserCheck,
  Plane,
  Laptop,
} from "lucide-react";
import { useState, useEffect } from "react";


export default function StatsCards({ employees }) {
  const [headCount, setHeadCount] = useState(null)
  const [activeCount, setactiveCount] = useState(null)
  const [leaveCount, setleaveCount] = useState(null)
  const [remoteCount, setremoteCount] = useState(null)
  useEffect(() => {
    if (employees) {
      setHeadCount(employees.length)
      setactiveCount(employees.filter((employee) => employee.status == "Active").length)
      setleaveCount(employees.filter((employee) => employee.status == "On Leave").length || "--")
      setremoteCount(employees.filter((employee) => employee.status == "On remote").length || "--")
    }
  }, [employees])

  const stats = [
    {
      title: "TOTAL HEADCOUNT",
      value: headCount,
      icon: Users,
      bg: "bg-blue-50",
      color: "text-blue-700",
    },
    {
      title: "ACTIVE NOW",
      value: activeCount,
      icon: UserCheck,
      bg: "bg-green-50",
      color: "text-green-600",
    },
    {
      title: "ON LEAVE",
      value: leaveCount,
      icon: Plane,
      bg: "bg-orange-50",
      color: "text-orange-500",
    },
    {
      title: "REMOTE",
      value: remoteCount,
      icon: Laptop,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
    },
  ];

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.bg}`}
              >
                <Icon
                  size={18}
                  className={item.color}
                />
              </div>

              <div>
                <p className="text-[12px] font-semibold uppercase tracking-widest text-slate-400">
                  {item.title}
                </p>

                <h3 className={`mt-1 text-2xl font-bold ${item.color}`}>
                  {item.value}
                </h3>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}