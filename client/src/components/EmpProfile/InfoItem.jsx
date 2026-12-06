export default function InfoItem({
  label,
  value,
  highlight = false,
}) {
  return (
    <div className="pb-5 border-b last:border-none">
      <div className="flex justify-between items-center">
        <span className="uppercase text-xs tracking-wider text-slate-500">
          {label}
        </span>

        <span
          className={`font-semibold ${
            highlight
              ? "text-blue-700"
              : "text-slate-900"
          }`}
        >
          {value}
        </span>
      </div>
    </div>
  );
}