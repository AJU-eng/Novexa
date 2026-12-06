import { Shield } from "lucide-react";

export default function VerificationPolicyCard() {
  return (
    <div className="overflow-hidden rounded-xl bg-blue-700 text-white">

      <div className="p-6">

        <h3 className="text-2xl font-bold">
          Verification Policy
        </h3>

        <p className="mt-4 text-sm leading-7 text-blue-100">
          All documents are stored in an encrypted vault and are strictly
          used for background verification and compliance purposes only.
        </p>

      </div>

      <div className="flex justify-end pr-6 pb-6 opacity-20">

        <Shield size={90} />

      </div>

    </div>
  );
}