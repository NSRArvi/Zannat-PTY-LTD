import { Check } from "lucide-react";

export default function Steps({ currentStep = 1, onStepClick }) {
  const steps = [
    { id: 1, label: "Personal Details" },
    { id: 2, label: "Income & Assets" },
    { id: 3, label: "Expense & Liabilities" },
    { id: 4, label: "Needs & Objectives" },
    { id: 5, label: "Documents" },
    { id: 6, label: "Lender" },
  ];

  return (
    <div className="overflow-x-auto pb-2 mb-6">
      <div className="flex items-center min-w-[780px]">
      {steps.map((step, index) => {
        const isActive = step.id === currentStep;
        const isDone = step.id < currentStep;
        const isClickable = isDone && typeof onStepClick === "function";
        return (
          <div
            key={step.id}
            className="flex items-center flex-1 last:flex-none"
          >
            <button
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepClick(step.id)}
              className={`flex items-center gap-3 shrink-0 bg-transparent border-0 p-0 text-left ${
                isClickable ? "cursor-pointer hover:opacity-80 transition-opacity" : "cursor-default"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm ${
                  isActive
                    ? "bg-primary text-white"
                    : isDone
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-text-primary"
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : step.id}
              </div>
              <span
                className={`font-semibold ${isActive ? "text-primary" : "text-text-primary"}`}
              >
                {step.label}
              </span>
            </button>
            {index < steps.length - 1 && (
              <div className="flex-1 h-px bg-gray-200 mx-4" />
            )}
          </div>
        );
      })}
      </div>
    </div>
  );
}
