import AddressInformation from "../PersonalForm/AddressInformation";
import BasicInformation from "../PersonalForm/BasicInformation";
import ContactInformation from "../PersonalForm/ContactInformation";
import ProfileCard from "../PersonalForm/ProfileCard";

export default function PersonalForm() {
  return (
    <div className="grid grid-cols-12 gap-6">

      {/* Left Profile Card */}

      <div className="col-span-12 lg:col-span-3">
        <ProfileCard />
      </div>

      {/* Right Form */}

      <div className="col-span-12 lg:col-span-9">

        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-8">

          <BasicInformation />

          <hr className="border-gray-200" />

          <ContactInformation />

          <hr className="border-gray-200" />

          <AddressInformation />

        </div>

      </div>

    </div>
  );
}