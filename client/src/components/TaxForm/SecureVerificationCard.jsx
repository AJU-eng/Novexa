
export default function SecureVerificationCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#FBFBFF] p-5">

      <img
        src={secureImg}
        alt="verification"
        className="mx-auto h-64 w-full rounded-lg object-cover"
      />

      <div className="mt-5 text-center">

        <h3 className="text-3xl font-bold text-slate-900">
          Secure Verification
        </h3>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Tax identifiers are encrypted and stored according to
          enterprise-grade security protocols.
        </p>

      </div>

    </div>
  );
}