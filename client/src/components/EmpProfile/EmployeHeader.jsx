import { Camera, Download, Pencil } from "lucide-react";

export default function ProfileHeader() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">

      <div className="flex items-center gap-5">

        <div className="relative">

          <img
            src="/avatar.jpg"
            className="w-24 h-24 rounded-xl object-cover border"
          />

          <button className="absolute -bottom-2 -right-2 w-9 h-9 rounded-lg bg-blue-700 text-white flex items-center justify-center shadow">
            <Camera size={16} />
          </button>

        </div>

        <div>

          <h1 className="text-2xl font-bold text-slate-900">
            John Doe
          </h1>

          <div className="flex gap-2 mt-2">

            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
              Senior Software Engineer
            </span>

            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
              Engineering
            </span>

          </div>

          <p className="text-sm text-blue-700 mt-2 font-medium">
            ● Active • Full-time
          </p>

        </div>

      </div>

      <div className="flex gap-3">

        <button className="h-11 px-5 rounded-lg bg-slate-100 flex items-center gap-2 hover:bg-slate-200">

          <Download size={18} />

          Export PDF

        </button>

        <button className="h-11 px-5 rounded-lg bg-blue-700 text-white flex items-center gap-2 hover:bg-blue-800">

          <Pencil size={18} />

          Edit Profile

        </button>

      </div>

    </div>
  );
}