import FormInput from "../OnboardForm/FormInput";
import FormSelect from "../OnboardForm/FormSelect";

export default function ContactInformation() {
  return (
    <div>
      {/* Section Header */}
      <div className="mb-5">
        <h3 className="text-base font-semibold text-slate-800">
          Contact Information
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Emergency and additional contact details.
        </p>
      </div>

      <div className="space-y-5">

        {/* Row 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormInput
            name="PersonalDetails.emg_contact.contact_name"
            label="Emergency Contact Name"
            placeholder="Enter contact name"
            required
          />

          <FormInput
            name="PersonalDetails.emg_contact.contact_number"
            label="Emergency Contact Number"
            placeholder="+91 9876543210"
            required
          />
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormInput
            name="PersonalDetails.emg_contact.alt_number"
            label="Alternate Phone Number"
            placeholder="+91 9876543210"
          />

          <FormInput
            name="PersonalDetails.emg_contact.nationality"
            label="Nationality"
            placeholder="Indian"
            required
          />
        </div>

        {/* Row 3 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormSelect
            name="PersonalDetails.emg_contact.blood_group"
            required
            label="Blood Group"
            options={[
              { id: "A+", name: "A+" },
              { id: "A-", name: "A-" },
              { id: "B+", name: "B+" },
              { id: "B-", name: "B-" },
              { id: "AB+", name: "AB+" },
              { id: "AB-", name: "AB-" },
              { id: "O+", name: "O+" },
              { id: "O-", name: "O-" },
            ]}
          />
        </div>

      </div>
    </div>
  );
}