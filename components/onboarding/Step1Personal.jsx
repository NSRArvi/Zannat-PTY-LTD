"use client";

import { AlertCircle, ArrowRight, ChevronDown } from "lucide-react";

const ID_TYPE_OPTIONS = [
  { value: "driver_licence", label: "Driver Licence" },
  { value: "passport", label: "Passport" },
  { value: "national_id", label: "National ID" },
  { value: "other", label: "Other" },
];

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs text-[#dc2626] font-medium flex items-center gap-1.5">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export default function Step1Personal({
  data,
  onChange,
  errors,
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
      {/* Personal Information */}
      <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <h3 className="text-base sm:text-lg font-bold text-text-dark">
          Personal Information
        </h3>

        <div className="bg-[#f8f9fa] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Full Name*
              </label>
              <input
                type="text"
                value={data.fullName}
                onChange={(e) => onChange("fullName", e.target.value)}
                placeholder="Noor Washe"
                className={inputClass(errors.fullName)}
              />
              <FieldError message={errors.fullName} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Email Address*
              </label>
              <input
                type="email"
                value={data.email}
                disabled
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 text-sm text-text-primary outline-none cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Phone Number*
              </label>
              <input
                type="tel"
                value={data.phone}
                onChange={(e) => onChange("phone", e.target.value)}
                placeholder="+61 412 345 678"
                className={inputClass(errors.phone)}
              />
              <FieldError message={errors.phone} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Residential Address*
              </label>
              <input
                type="text"
                value={data.residentialAddress}
                onChange={(e) => onChange("residentialAddress", e.target.value)}
                placeholder="Level 4, 120 Collins Street"
                className={inputClass(errors.residentialAddress)}
              />
              <FieldError message={errors.residentialAddress} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Date of Birth*
              </label>
              <input
                type="date"
                value={data.dob}
                onChange={(e) => onChange("dob", e.target.value)}
                className={inputClass(errors.dob)}
              />
              <FieldError message={errors.dob} />
            </div>
          </div>
        </div>
      </div>

      {/* Identification */}
      <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-text-dark">
            Identification
          </h3>
          <p className="text-xs text-text-primary mt-0.5">
            Used to verify your identity. Upload the document in Step 4.
          </p>
        </div>

        <div className="bg-[#f8f9fa] rounded-xl p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                ID Type*
              </label>
              <div className="relative">
                <select
                  value={data.idType}
                  onChange={(e) => onChange("idType", e.target.value)}
                  className={`appearance-none pr-10 cursor-pointer ${inputClass(
                    errors.idType
                  )}`}
                >
                  {ID_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <FieldError message={errors.idType} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                ID Number*
              </label>
              <input
                type="text"
                value={data.idNumber}
                onChange={(e) => onChange("idNumber", e.target.value)}
                placeholder="12345678"
                className={inputClass(errors.idNumber)}
              />
              <FieldError message={errors.idNumber} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Expiry Date*
              </label>
              <input
                type="date"
                value={data.idExpiryDate}
                onChange={(e) => onChange("idExpiryDate", e.target.value)}
                className={inputClass(errors.idExpiryDate)}
              />
              <FieldError message={errors.idExpiryDate} />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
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
          <span>{isSubmitting ? "Saving..." : "Continue to Business"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
