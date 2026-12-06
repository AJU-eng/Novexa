import { Check } from "lucide-react";

export default function Stepper({ currentStep }) {
  const steps = [
    "Personal Details",
    "Bank Details",
    "Tax Compliance",
    "Documents",
  ];

  return (
    <div className="w-full bg-white rounded-xl border border-gray-200 shadow-sm px-6 py-5">
      <div className="relative flex items-start justify-between">

        {/* Progress Line */}
        <div className="absolute left-[18px] right-[18px] top-[18px] h-[2px] bg-gray-200">
          <div
            className="h-full bg-blue-700 transition-all duration-300"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {steps.map((step, index) => {
          const number = index + 1;
          const completed = number < currentStep;
          const active = number === currentStep;

          return (
            <div
              key={step}
              className="relative z-10 flex flex-col items-center bg-white px-1"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all
                  ${completed
                    ? "bg-blue-700 border-blue-700 text-white"
                    : active
                      ? "bg-blue-700 border-blue-700 text-white"
                      : "bg-blue-100 border-gray-300 text-blue-700"
                  }`}
              >
                {completed ? <Check size={15} /> : number}
              </div>

              <p
                className={`mt-2 text-xs md:text-sm font-medium whitespace-nowrap ${active || completed
                    ? "text-blue-900"
                    : "text-gray-500"
                  }`}
              >
                {step}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}