import { useFormikContext } from "formik";
import { useEffect } from "react";

export default function NavigationButtons({
  step,
  prevStep,
  nextStep,
  handleSubmit,
}) {
  const { values, validateForm, setTouched } = useFormikContext()

  const handleNext = async () => {
    const errors = await validateForm();

    if (Object.keys(errors).length === 0) {
      console.log(values);
      nextStep();
    } else {
      console.log(errors);

      setTouched(errors, true);
    }
  };

  useEffect(()=>{
    console.log(step);
    
  },[step])
  return (
    <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
      <button
        type="button"
        onClick={prevStep}
        disabled={step === 1}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${step === 1
          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
          : "border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
      >
        Previous
      </button>

      {step < 4 ? (
        <button
          type="button"
          key={"next"}
          onClick={handleNext}
          className="px-5 py-2 text-sm font-medium rounded-md bg-blue-700 text-white hover:bg-blue-800 transition-all duration-200"
        >
          Next
        </button>
      ) : (
        <button
          onClick={handleSubmit}
          type="submit"
          key={"submit"}
          className="px-5 py-2 text-sm font-medium rounded-md bg-green-600 text-white hover:bg-green-700 transition-all duration-200"
        >
          Submit
        </button>
      )}
    </div>
  );
}