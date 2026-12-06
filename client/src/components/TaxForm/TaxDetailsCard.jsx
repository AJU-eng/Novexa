import FormInput from "../OnboardForm/FormInput";
import ComplianceNote from "./CompilanceNote";

export default function TaxDetailsCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="space-y-5">

        {/* PAN */}
        <div>
          <FormInput
            name="TaxDetails.pan_no"
            label="PAN Number"
            placeholder="ABCDE1234F"
          />

          <p className="mt-1 text-xs text-slate-500">
            10-digit alphanumeric Permanent Account Number.
          </p>
        </div>

        {/* UAN + ESIC */}
        <div className="grid grid-cols-2 gap-5">
          <div>
            <FormInput
              name="TaxDetails.uan_no"
              label="UAN Number"
              placeholder="123456789012"
            />

            <p className="mt-1 text-xs text-slate-500">
              Universal Account Number for PF.
            </p>
          </div>

          <div>
            <FormInput
              name="TaxDetails.esic_no"
              label="ESIC Number"
              placeholder="10-digit ESIC"
            />

            <p className="mt-1 text-xs text-slate-500">
              Employee State Insurance Code.
            </p>
          </div>
        </div>

        <ComplianceNote />
      </div>
    </div>
  );
}