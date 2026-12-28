"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Plus, X } from "lucide-react";

export function SubmitScenarioModal({
  isOpen,
  customerName,
  loanType,
  loanAmount,
  homeLoanType,
  lenderName,
  productName,
  uploadedDocsCount,
  totalDocsCount = 5,
  consent,
  onConsentChange,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-text-dark">
              Submit this scenario?
            </h3>
            <p className="text-xs sm:text-sm text-text-primary mt-1">
              Please review the summary before submitting. You can still edit
              details afterwards.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-text-primary hover:text-text-dark rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Card */}
        <div className="bg-[#f8f9fa] rounded-2xl p-5 space-y-3.5 text-sm">
          <div>
            <p className="text-xs text-text-primary">Customer</p>
            <p className="font-bold text-text-dark mt-0.5">
              {customerName || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-primary">Loan</p>
            <p className="font-bold text-text-dark mt-0.5">
              {[
                loanType || "Home Loan",
                loanAmount ? `AUD ${Number(loanAmount).toLocaleString()}` : "",
                homeLoanType,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-primary">Lender &amp; Product</p>
            <p className="font-bold text-text-dark mt-0.5">
              {[lenderName, productName].filter(Boolean).join(" · ") || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-primary">Documents</p>
            <p className="font-bold text-text-dark mt-0.5">
              {uploadedDocsCount} of {totalDocsCount} uploaded
            </p>
          </div>
        </div>

        {/* Consent Checkbox */}
        <label className="flex items-start gap-2.5 text-xs sm:text-sm text-text-dark cursor-pointer select-none">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => onConsentChange(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded accent-[#4f6bf5] cursor-pointer shrink-0"
          />
          <span>
            The customer has consented to Zannat storing and sharing this
            information with lenders.
          </span>
        </label>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark cursor-pointer"
          >
            Go Back
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting || !consent}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Scenario"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function LeaveWithoutSavingModal({
  isOpen,
  onStay,
  onLeave,
  onSaveDraft,
  isSaving,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onStay}
      />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md p-6 space-y-5">
        <div className="w-10 h-10 rounded-full bg-[#fffbeb] flex items-center justify-center text-[#d97706]">
          <AlertCircle className="w-5 h-5" />
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Leave without saving?
          </h3>
          <p className="text-xs sm:text-sm text-text-primary mt-1.5 leading-relaxed">
            You have unsaved changes in this scenario. Save it as a draft to
            finish later from Scenarios › Draft.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onStay}
            className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-text-dark cursor-pointer"
          >
            Stay on Page
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="px-4 py-2.5 rounded-xl border border-[#fecaca] bg-white hover:bg-[#fef2f2] text-[#dc2626] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Leave
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSaving}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save as Draft"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ScenarioCreatedSuccess({
  scenarioCode,
  customerName,
  loanType,
  lenderName,
  productName,
  amount,
  onCreateAnother,
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 py-16 px-6 text-center shadow-2xs">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="w-14 h-14 rounded-full bg-[#f0fdf4] flex items-center justify-center text-[#16a34a] mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-dark">
            Scenario {scenarioCode} created
          </h2>
          <p className="text-sm text-text-primary mt-2 leading-relaxed">
            {customerName}&apos;s {loanType || "Home Loan"} scenario has been
            submitted with {lenderName || "selected lender"} ·{" "}
            {productName || loanType || "Home Loan"}. Track it anytime from My
            Scenarios.
          </p>
        </div>

        {/* Summary Pill */}
        <div className="bg-[#f8f9fa] rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left text-sm">
          <div>
            <p className="text-xs text-text-primary">Scenario ID</p>
            <p className="font-bold text-text-dark mt-0.5">{scenarioCode}</p>
          </div>
          <div>
            <p className="text-xs text-text-primary">Status</p>
            <p className="font-bold text-primary mt-0.5">Submitted</p>
          </div>
          <div>
            <p className="text-xs text-text-primary">Lender</p>
            <p className="font-bold text-text-dark mt-0.5">
              {lenderName || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-primary">Amount</p>
            <p className="font-bold text-text-dark mt-0.5">
              ${Number(amount || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard/scenarios"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all shadow-xs"
          >
            <span>View Scenario</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={onCreateAnother}
            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Another</span>
          </button>
        </div>

        <div>
          <Link
            href="/dashboard/scenarios"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Back to Scenarios
          </Link>
        </div>
      </div>
    </div>
  );
}
