import { CalendarDays } from "lucide-react";
import { useField } from "formik";

export default function FormDate({
  label,
  required = false,
  ...props
}) {
  const [field, meta] = useField(props);

  return (
    <div>
      <label className="block mb-1.5 text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <div className="relative">

        <input
          type="date"
          {...field}
          {...props}
          className={`
            w-full
            h-10
            rounded-lg
            px-3
            pr-10
            text-sm
            outline-none
            ${
              meta.touched && meta.error
                ? "border border-red-500"
                : "border border-gray-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            }
          `}
        />

        <CalendarDays
          size={16}
          className="
            absolute
            right-3
            top-1/2
            -translate-y-1/2
            text-gray-500
            pointer-events-none
          "
        />

      </div>

      {meta.touched && meta.error && (
        <p className="mt-1 text-sm text-red-500">
          {meta.error}
        </p>
      )}
    </div>
  );
}