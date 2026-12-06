import { useSelector } from "react-redux";

export default function ProgressCard() {
  const totalHours=useSelector((state)=>state.user.TotalHours)
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-[10px] font-medium uppercase tracking-widest text-gray-400">
        Today's Progress
      </p>

      <h2 className="mt-3 text-3xl font-bold text-gray-900">
        {totalHours}
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Working Hours
      </p>

      <div className="mt-6">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Target: 8h</span>
          <span className="font-medium">68%</span>
        </div>

        <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-blue-700"
            style={{ width: "68%" }}
          />
        </div>
      </div>
    </div>
  );
}