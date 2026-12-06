// src/components/EmployeeProfile/ProfileHero.jsx

import {
  Camera,
  Download,
  Pencil,
  Building2,
  BadgeCheck,
  MapPin,
  Code2,
} from "lucide-react";

import StatusBadge from "./StatusBadge";
import ActionButton from "./ActionButton";
import { imageUrl } from "../../redux/services/axios";

export default function ProfileHero({ data }) {
  return (
    <div className="relative overflow-hidden px-13 rounded-2xl border border-gray-200 bg-white shadow-sm">

      {/* Background Decoration */}
      <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-blue-50 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-slate-100 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-6 p-6 lg:flex-row lg:items-center">

        {/* Left Section */}
        <div className="flex items-center gap-5">

          {/* Avatar */}
          <div className="relative shrink-0">

            <img
              src={`${imageUrl}/${data?.photo}`}
              alt="Employee"
              className="h-20 w-20 rounded-2xl border-2 border-white object-cover shadow-md"
            />

            <button className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow transition hover:bg-blue-600 hover:text-white">
              <Camera size={15} />
            </button>

          </div>

          {/* Employee Details */}
          <div>

            <h1 className="text-2xl font-bold text-gray-900">
              {data?.f_name + " " + data?.m_name + " " + data?.l_name}
            </h1>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2">
              <Code2 size={14} className="text-blue-600" />

              <span className="text-sm font-semibold text-blue-700">
                {data?.desgination_id?.toUpperCase()}
              </span>
            </div>

            {/* Info Tags */}
            <div className="mt-4 flex flex-wrap gap-2">

              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700">
                <Building2 size={14} className="text-blue-600" />
                {data?.department_id}
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700">
                <BadgeCheck size={14} className="text-green-600" />
                {data?.id}
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700">
                <MapPin size={14} className="text-red-500" />
                {data?.city}
              </div>

            </div>

            <div className="mt-4">
              <StatusBadge status={data?.status} />
            </div>

          </div>

        </div>

        {/* Right Section */}
        <div className="flex flex-col items-end gap-4">

          {/* Quick Stats */}
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 py-5">

            <div className="rounded-xl border border-blue-100 bg-blue-50 px-5 py-3 text-center transition hover:shadow-sm">
              <p className="text-2xl font-bold text-blue-600">98%</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                Attendance
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-5 py-3 text-center transition hover:shadow-sm">
              <p className="text-2xl font-bold text-emerald-600">5 Yrs</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                Experience
              </p>
            </div>

            <div className="rounded-xl border border-violet-100 bg-violet-50 px-5 py-3 text-center transition hover:shadow-sm">
              <p className="text-2xl font-bold text-violet-600">4.8</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                Performance
              </p>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">

            <ActionButton
              icon={<Download size={16} />}
              label="Export"
              variant="secondary"
            />



          </div>

        </div>

      </div>

    </div>
  );
}