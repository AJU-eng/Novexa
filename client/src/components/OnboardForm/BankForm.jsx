import BankDetailsCard from "../BankForm/BankDetails";
import BankImageCard from "../BankForm/BankImageCard";
import InfoCard from "../BankForm/InfoCard";


export default function BankForm() {
  return (
    <div className="grid grid-cols-12 gap-6">

      {/* Left Side */}
      <div className="col-span-12 lg:col-span-4 space-y-5">

        <InfoCard />

        {/* <BankImageCard /> */}

      </div>

      {/* Right Side */}
      <div className="col-span-12 lg:col-span-8">

        <BankDetailsCard />

      </div>

    </div>
  );
}