import { AlertCircle } from "lucide-react";

const tasks = [
  {
    id: 1,
    title: "Submit Q3 Expenditure Report",
    due: "Due: Oct 20th, 2023",
    priority: "HIGH PRIORITY",
    color: "border-red-500",
    badge: "bg-red-50 text-red-500",
  },
  {
    id: 2,
    title: "Weekly Team Timesheet Approval",
    due: "Due: Yesterday",
    priority: "OVERDUE",
    color: "border-amber-500",
    badge: "bg-amber-50 text-amber-600",
  },
];

export default function OverdueTasks() {
  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle
            size={17}
            className="text-red-500"
          />

          <h2 className="text-lg font-semibold text-slate-900">
            Overdue Tasks
          </h2>
        </div>

        <button className="text-sm font-medium text-blue-600 hover:underline">
          View All
        </button>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`rounded-xl border border-l-4 ${task.color} bg-white p-4 shadow-sm transition hover:shadow-md`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {task.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {task.due}
                </p>
              </div>

              <span
                className={`rounded-md px-2.5 py-1 text-[10px] font-semibold tracking-wide ${task.badge}`}
              >
                {task.priority}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}