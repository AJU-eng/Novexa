import { Info } from "lucide-react";

export default function ComplianceNote() {
  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">

      <div className="flex items-start gap-3">

        <Info
          size={20}
          className="text-blue-700 mt-0.5"
        />

        <div>

          <h4 className="text-sm font-semibold text-blue-800">
            A Note on Compliance
          </h4>

          <p className="mt-1 text-sm leading-6 text-slate-600">
            Ensure these details match the employee's government
            records to avoid payroll delays or regulatory penalties
            during audit cycles.
          </p>

        </div>

      </div>

    </div>
  );
}