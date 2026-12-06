import { useField } from "formik";

export default function FormInput({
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

      <input
        {...field}
        {...props}
        className={`
          w-full
          h-10
          rounded-lg
          border
          px-3
          text-sm
          outline-none
          transition
          ${meta.touched && meta.error
            ? "border-red-500"
            : "border-gray-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          }
        `}
      />

      {meta.touched && meta.error && (
        <p className="mt-1 text-sm text-red-500">
          {meta.error}
        </p>
      )}
    </div>
  );
}