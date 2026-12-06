import FormInput from "../OnboardForm/FormInput";
import FormSelect from "../OnboardForm/FormSelect";

export default function AddressInformation() {
  return (
    <div>
      {/* Section Header */}
      <div className="mb-5">
        <h3 className="text-base font-semibold text-slate-800">
          Address Information
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Enter the employee's residential address.
        </p>
      </div>

      <div className="space-y-5">

        {/* Address Line 1 */}
        <FormInput
          name="PersonalDetails.address_line1"
          label="Address Line 1"
          placeholder="House No, Street, Area"
          required
        />

        {/* Address Line 2 */}
        <FormInput
          name="PersonalDetails.address_line2"
          label="Address Line 2"
          placeholder="Apartment, Landmark (Optional)"
        />

        {/* City State PIN */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          <FormInput
            name="PersonalDetails.city"
            label="City"
            placeholder="Enter city"
            required
          />

          <FormInput
            name="PersonalDetails.state"
            label="State"
            placeholder="Enter state"
            required
          />

          <FormInput
            name="PersonalDetails.pin"
            label="Postal Code"
            placeholder="673001"
            required
          />

        </div>

        {/* Country */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <FormSelect
            name="PersonalDetails.country"
            label="Country"
            required
            options={[
              { id: "india", name: "India" },
              { id: "united_states", name: "United States" },
              { id: "united_kingdom", name: "United Kingdom" },
              { id: "canada", name: "Canada" },
              { id: "australia", name: "Australia" },
            ]}
          />

        </div>

      </div>
    </div>
  );
}