export default function InfoSection({
  label,
  value,
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">
        {label}
      </p>

      <p className="text-lg text-slate-900 font-medium leading-7">
        {value}
      </p>
    </div>
  );
}