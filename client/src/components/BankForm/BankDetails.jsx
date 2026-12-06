import FormInput from "../OnboardForm/FormInput";
import FormSelect from "../OnboardForm/FormSelect";

export default function BankDetailsCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-7">

      <div className="space-y-5">

        <FormInput
          name="BankDetails.bank_name"
          label="Bank Name"
          placeholder="e.g. JPMorgan Chase or HDFC Bank"
          required
        />

        <div>
          <FormInput
            name="BankDetails.acc_no"
            label="Account Number"
            placeholder="Enter full account number"
            required
          />

          <p className="mt-1 text-xs text-gray-500">
            Sensitive information is masked for security.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5">

          <FormInput
            name="BankDetails.ifsc_code"
            label="IFSC Code / Swift Code"
            placeholder="ABCD0123456"
            required
          />

          <FormSelect
            name="BankDetails.acc_type"
            label="Account Type"
            required
           options={[
  { id: "savings", name: "Savings" },
  { id: "current", name: "Current" },
  { id: "salary", name: "Salary" },
]}
          />

        </div>

        <hr className="my-3" />

        <div className="flex items-start gap-3">

          <input
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-gray-300"
          />

          <p className="text-sm leading-6 text-slate-700">
            I confirm that the bank details provided belong to the employee
            and are accurate as per the bank records.
          </p>

        </div>

      </div>

    </div>
  );
}