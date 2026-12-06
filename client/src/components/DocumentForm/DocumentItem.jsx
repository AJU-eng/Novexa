import { FileImage, FileText } from "lucide-react";

export default function DocumentItem({
  type,
  name,
  category,
  size,
  time,
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFF] p-4">

      <div className="flex items-center gap-4">

        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">

          {type === "pdf" ? (
            <FileText className="text-red-600" size={22} />
          ) : (
            <FileImage className="text-blue-700" size={22} />
          )}

        </div>

        <div>

          <h4 className="font-semibold text-slate-800">
            {name}
          </h4>

          <p className="text-sm text-gray-500">
            {category} • {size} • Uploaded {time}
          </p>

        </div>

      </div>

    </div>
  );
}