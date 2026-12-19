"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
} from "lucide-react";

const ASSOCIATIONS = ["MFAA", "FBAA", "CAFBA", "Other"];

const EXPERIENCE_OPTIONS = [
  "Less than 1 year",
  "1 – 3 years",
  "3 – 5 years",
  "5 – 10 years",
  "10+ years",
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

export default function Step3Professional({
  data,
  onChange,
  specialisations,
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

  const toggleSpecialisation = (id) => {
    const current = Array.isArray(data.specialisationIds)
      ? data.specialisationIds
      : [];
    const exists = current.includes(id);
    const next = exists ? current.filter((x) => x !== id) : [...current, id];
    onChange("specialisationIds", next);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 space-y-6 shadow-2xs">
      {/* Licensing & Accreditation */}
      <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <h3 className="text-base sm:text-lg font-bold text-text-dark">
          Licensing &amp; Accreditation
        </h3>

        <div className="bg-[#f8f9fa] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Credit Licence / ACR Number*
              </label>
              <input
                type="text"
                value={data.aclOrCrnNumber}
                onChange={(e) => onChange("aclOrCrnNumber", e.target.value)}
                placeholder="ACR 512345"
                className={inputClass(errors.aclOrCrnNumber)}
              />
              <FieldError message={errors.aclOrCrnNumber} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Licensee Name*
              </label>
              <input
                type="text"
                value={data.aggregatorName}
                onChange={(e) => onChange("aggregatorName", e.target.value)}
                placeholder="Washe Finance Group Pty Ltd"
                className={inputClass(errors.aggregatorName)}
              />
              <FieldError message={errors.aggregatorName} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Licence Expiry*
              </label>
              <input
                type="date"
                value={data.licenceExpiryDate}
                onChange={(e) => onChange("licenceExpiryDate", e.target.value)}
                className={inputClass(errors.licenceExpiryDate)}
              />
              <FieldError message={errors.licenceExpiryDate} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Industry Association*
              </label>
              <div className="relative">
                <select
                  value={data.industryAssociation}
                  onChange={(e) =>
                    onChange("industryAssociation", e.target.value)
                  }
                  className={`appearance-none pr-10 cursor-pointer ${inputClass(
                    errors.industryAssociation
                  )}`}
                >
                  {ASSOCIATIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <FieldError message={errors.industryAssociation} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Membership Number*
              </label>
              <input
                type="text"
                value={data.membershipNumber}
                onChange={(e) => onChange("membershipNumber", e.target.value)}
                placeholder="MFAA 487213"
                className={inputClass(errors.membershipNumber)}
              />
              <FieldError message={errors.membershipNumber} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Years of Experience*
              </label>
              <div className="relative">
                <select
                  value={data.yearsOfExperience}
                  onChange={(e) =>
                    onChange("yearsOfExperience", e.target.value)
                  }
                  className={`appearance-none pr-10 cursor-pointer ${inputClass(
                    errors.yearsOfExperience
                  )}`}
                >
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <FieldError message={errors.yearsOfExperience} />
            </div>
          </div>
        </div>
      </div>

      {/* Specialisations & Bio */}
      <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-text-dark">
            Specialisations &amp; Bio
          </h3>
          <p className="text-xs text-text-primary mt-0.5">
            Shown to customers on your proposals.
          </p>
        </div>

        <div className="bg-[#f8f9fa] rounded-xl p-4 sm:p-5 space-y-5">
          {/* Specialisation Chips */}
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-2.5">
              Specialisations*
            </label>
            <div className="flex flex-wrap gap-2.5">
              {specialisations.map((spec) => {
                const selected = (data.specialisationIds || []).includes(
                  spec.id
                );
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => toggleSpecialisation(spec.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
                      selected
                        ? "bg-[#eef2ff] border-[#c7d2fe] text-primary"
                        : "bg-white border-gray-200 text-text-dark hover:bg-gray-50"
                    }`}
                  >
                    <span>{spec.name}</span>
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
            <FieldError message={errors.specialisationIds} />
          </div>

          {/* Short Bio */}
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1.5">
              Short Bio*
            </label>
            <textarea
              rows={4}
              maxLength={300}
              value={data.bio}
              onChange={(e) => onChange("bio", e.target.value)}
              placeholder="Mortgage broker with 8 years' experience helping first home buyers and investors across Victoria. I work with 30+ lenders to find the right fit."
              className={`resize-none ${inputClass(errors.bio)}`}
            />
            <div className="flex items-center justify-between mt-1">
              <FieldError message={errors.bio} />
              <span className="text-xs text-text-primary ml-auto">
                {(data.bio || "").length} / 300
              </span>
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
            <span>{isSubmitting ? "Saving..." : "Continue to Documents"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
