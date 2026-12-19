"use client";

import { Check } from "lucide-react";

const STEPS = [
  { number: 1, title: "Personal" },
  { number: 2, title: "Business" },
  { number: 3, title: "Professional" },
  { number: 4, title: "Documents" },
  { number: 5, title: "Joining Fee" },
];

export default function OnboardingStepper({ currentStep, onStepClick }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 px-5 sm:px-8 py-5 shadow-2xs overflow-x-auto">
      <div className="flex items-center justify-between min-w-[600px]">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isLast = index === STEPS.length - 1;

          return (
            <div
              key={step.number}
              className={`flex items-center ${isLast ? "" : "flex-1"}`}
            >
              <button
                type="button"
                onClick={() => isCompleted && onStepClick?.(step.number)}
                disabled={!isCompleted}
                className={`flex items-center gap-3 text-left ${
                  isCompleted ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                    isCompleted
                      ? "bg-[#22c55e] text-white"
                      : isCurrent
                      ? "bg-[#4f6bf5] text-white"
                      : "bg-white border border-gray-300 text-text-primary"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    step.number
                  )}
                </div>

                <div>
                  <p className="text-[11px] text-text-primary font-medium leading-tight">
                    Step {step.number}
                  </p>
                  <p
                    className={`text-sm font-semibold leading-tight mt-0.5 ${
                      isCurrent || isCompleted
                        ? "text-text-dark"
                        : "text-text-primary"
                    }`}
                  >
                    {step.title}
                  </p>
                </div>
              </button>

              {!isLast && (
                <div
                  className={`flex-1 h-[2px] mx-4 rounded-full ${
                    isCompleted ? "bg-[#22c55e]" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
