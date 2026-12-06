import { Users } from "lucide-react";

export default function UpcomingMeeting() {
  return (
    <div className="rounded-xl bg-blue-700 p-4 text-white shadow-sm">
      <span className="inline-flex rounded-full bg-blue-500 px-2.5 py-1 text-[11px] font-medium">
        Upcoming
      </span>

      <h2 className="mt-3 text-xl font-semibold">
        Team Sync
      </h2>

      <h3 className="mt-1 text-lg font-medium text-blue-100">
        2:00 PM
      </h3>

      <p className="mt-3 text-sm leading-6 text-blue-100">
        Meeting Room Alpha
        <br />
        3rd Floor & Zoom
      </p>

      <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-white/30"></div>
          <div className="-ml-2 h-8 w-8 rounded-full bg-white/30"></div>
          <div className="-ml-2 h-8 w-8 rounded-full bg-white/30"></div>
          <div className="-ml-2 h-8 w-8 rounded-full bg-white/30"></div>

          <div className="-ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xs">
            +12
          </div>
        </div>

        <Users size={18} className="text-blue-200" />
      </div>
    </div>
  );
}