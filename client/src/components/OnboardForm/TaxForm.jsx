import SecureVerificationCard from "../TaxForm/SecureVerificationCard";
import TaxDetailsCard from "../TaxForm/TaxDetailsCard";

export default function TaxForm() {
  return (
    <div className="grid grid-cols-12 gap-6">

      {/* Left */}
      <div className="col-span-12 lg:col-span-7">
        <TaxDetailsCard />
      </div>

      {/* Right */}
      <div className="col-span-12 lg:col-span-5">
        {/* <SecureVerificationCard /> */}
      </div>

    </div>
  );
}