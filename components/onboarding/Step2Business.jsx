"use client";

import { AlertCircle, ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

const BUSINESS_STRUCTURES = [
  { value: "company", label: "Company" },
  { value: "sole_trader", label: "Sole Trader" },
  { value: "partnership", label: "Partnership" },
  { value: "trust", label: "Trust" },
];

const AU_STATES = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"];

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs text-[#dc2626] font-medium flex items-center gap-1.5">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export default function Step2Business({
  data,
  onChange,
  errors,
  onPrevious,
  onSaveDraft,
  onNext,
  isSubmitting,
  isSavingDraft,
}) {
  const inputClass = (hasError) =>
    `w-full bg-white border rounded-xl px-4 py-3 text-sm text-text-dark placeholder:text-gray-400 outline-none transition-all ${
      hasError
        ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-1 focus:ring-[#ef4444]"
        : "border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
    }`;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 space-y-6 shadow-2xs">
      {/* Business Details */}
      <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <h3 className="text-base sm:text-lg font-bold text-text-dark">
          Business Details
        </h3>

        <div className="bg-[#f8f9fa] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Business / Trading Name*
              </label>
              <input
                type="text"
                value={data.companyName}
                onChange={(e) => onChange("companyName", e.target.value)}
                placeholder="Washe Finance Group"
                className={inputClass(errors.companyName)}
              />
              <FieldError message={errors.companyName} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                ABN*
              </label>
              <input
                type="text"
                value={data.abn}
                onChange={(e) => onChange("abn", e.target.value)}
                placeholder="51 824 753 556"
                className={inputClass(errors.abn)}
              />
              <FieldError message={errors.abn} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                ACN (optional)
              </label>
              <input
                type="text"
                value={data.acn}
                onChange={(e) => onChange("acn", e.target.value)}
                placeholder="Enter ACN"
                className={inputClass(errors.acn)}
              />
              <FieldError message={errors.acn} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Business Structure*
              </label>
              <div className="relative">
                <select
                  value={data.businessStructure}
                  onChange={(e) => onChange("businessStructure", e.target.value)}
                  className={`appearance-none pr-10 cursor-pointer ${inputClass(
                    errors.businessStructure
                  )}`}
                >
                  {BUSINESS_STRUCTURES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <FieldError message={errors.businessStructure} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Business Phone*
              </label>
              <input
                type="tel"
                value={data.businessPhone}
                onChange={(e) => onChange("businessPhone", e.target.value)}
                placeholder="+61 3 9012 3456"
                className={inputClass(errors.businessPhone)}
              />
              <FieldError message={errors.businessPhone} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Website (optional)
              </label>
              <input
                type="url"
                value={data.website}
                onChange={(e) => onChange("website", e.target.value)}
                placeholder="www.washefinance.com.au"
                className={inputClass(errors.website)}
              />
              <FieldError message={errors.website} />
            </div>
          </div>
        </div>
      </div>

      {/* Business Address */}
      <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <h3 className="text-base sm:text-lg font-bold text-text-dark">
          Business Address
        </h3>

        <div className="bg-[#f8f9fa] rounded-xl p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Street Address*
              </label>
              <input
                type="text"
                value={data.streetAddress}
                onChange={(e) => onChange("streetAddress", e.target.value)}
                placeholder="Level 4, 120 Collins Street"
                className={inputClass(errors.streetAddress)}
              />
              <FieldError message={errors.streetAddress} />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Suburb*
              </label>
              <input
                type="text"
                value={data.suburb}
                onChange={(e) => onChange("suburb", e.target.value)}
                placeholder="Melbourne"
                className={inputClass(errors.suburb)}
              />
              <FieldError message={errors.suburb} />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                State*
              </label>
              <div className="relative">
                <select
                  value={data.state}
                  onChange={(e) => onChange("state", e.target.value)}
                  className={`appearance-none pr-8 cursor-pointer ${inputClass(
                    errors.state
                  )}`}
                >
                  {AU_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <FieldError message={errors.state} />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Postcode*
              </label>
              <input
                type="text"
                value={data.postcode}
                onChange={(e) => onChange("postcode", e.target.value)}
                placeholder="3000"
                className={inputClass(errors.postcode)}
              />
              <FieldError message={errors.postcode} />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrevious}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark text-sm font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSavingDraft || isSubmitting}
            className="px-5 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSavingDraft ? "Saving..." : "Save as Draft"}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4f6bf5] hover:bg-blue-600 text-white text-sm font-semibold transition-colors shadow-xs cursor-pointer disabled:opacity-60"
          >
            <span>
              {isSubmitting ? "Saving..." : "Continue to Professional"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
