import { Shield, Lock } from "lucide-react";

export default function InfoCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#F6F8FF] p-6">

      <h2 className="text-2xl font-bold text-[#0A3D91]">
        Why this matters?
      </h2>

      <p className="mt-4 text-[15px] leading-7 text-slate-600">
        Secure bank details ensure timely payroll processing and tax
        compliance. Please verify the account number and IFSC code twice to
        avoid transaction failures.
      </p>

      <div className="mt-8 space-y-4">

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Shield size={18} />
          <span>SSL Encrypted</span>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Lock size={18} />
          <span>GDPR Compliant</span>
        </div>

      </div>

    </div>
  );
}