"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  FileText,
  Info,
  Upload,
} from "lucide-react";

function resolveReceiptUrl(path) {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  const origin = (
    process.env.NEXT_PUBLIC_API_URL || "https://zannat.nsrdev.com/api/v1"
  ).replace(/\/api\/v1\/?$/, "");
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs text-[#dc2626] font-medium flex items-center gap-1.5">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export default function Step5JoiningFee({
  feeConfig,
  payment,
  onChange,
  receiptFile,
  onReceiptSelect,
  errors,
  onPrevious,
  onSaveDraft,
  onSubmit,
  isSubmitting,
  isSavingDraft,
}) {
  const fileInputRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const amount = feeConfig?.amount ?? 400;
  const currency = feeConfig?.currency || "AUD";
  const accountName = feeConfig?.accountName || "Zannat Pty Ltd";
  const bankName = feeConfig?.bankName || "To be provided by Zannat";
  const bsb = feeConfig?.bsb || "XXX-XXX";
  const accountNumber = feeConfig?.accountNumber || "XXXX XXXX";
  const paymentReference = feeConfig?.paymentReference || "ZB-10482";

  const handleCopyRef = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(paymentReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const inputClass = (hasError) =>
    `w-full bg-white border rounded-xl px-4 py-3 text-sm text-text-dark placeholder:text-gray-400 outline-none transition-all ${
      hasError
        ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-1 focus:ring-[#ef4444]"
        : "border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
    }`;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 space-y-6 shadow-2xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Bank Transfer Details */}
        <div className="lg:col-span-5 border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
          <h3 className="text-base sm:text-lg font-bold text-text-dark">
            Bank Transfer Details
          </h3>

          {/* Blue Amount Card */}
          <div className="rounded-2xl p-5 text-white bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5]">
            <p className="text-xs text-white/85 font-medium">
              One-time joining fee
            </p>
            <p className="text-2xl sm:text-3xl font-bold mt-1">
              {currency} ${Number(amount).toFixed(2)}
            </p>
          </div>

          {/* Bank Details List */}
          <div className="bg-[#f8f9fa] rounded-xl p-4 divide-y divide-gray-200/70 text-sm">
            <div className="py-2.5 first:pt-0">
              <p className="text-xs text-text-primary">Account Name</p>
              <p className="font-semibold text-text-dark mt-0.5">
                {accountName}
              </p>
            </div>
            <div className="py-2.5">
              <p className="text-xs text-text-primary">Bank</p>
              <p className="font-semibold text-text-dark mt-0.5">{bankName}</p>
            </div>
            <div className="py-2.5">
              <p className="text-xs text-text-primary">BSB</p>
              <p className="font-semibold text-text-dark mt-0.5">{bsb}</p>
            </div>
            <div className="py-2.5">
              <p className="text-xs text-text-primary">Account Number</p>
              <p className="font-semibold text-text-dark mt-0.5">
                {accountNumber}
              </p>
            </div>
            <div className="py-2.5 last:pb-0">
              <p className="text-xs text-text-primary">Payment Reference</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-bold text-primary">
                  {paymentReference}
                </span>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="p-1 text-primary hover:bg-[#eef2ff] rounded-md transition-colors cursor-pointer"
                  aria-label="Copy payment reference"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#16a34a]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Submit Payment Proof */}
        <div className="lg:col-span-7 border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-text-dark">
              Submit Payment Proof
            </h3>
            <p className="text-xs text-text-primary mt-0.5">
              Use the payment reference so we can match your transfer.
            </p>
          </div>

          <div className="bg-[#f8f9fa] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-dark mb-1.5">
                  Transfer Date*
                </label>
                <input
                  type="date"
                  value={payment.transferDate}
                  onChange={(e) => onChange("transferDate", e.target.value)}
                  className={inputClass(errors.transferDate)}
                />
                <FieldError message={errors.transferDate} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-dark mb-1.5">
                  Transaction Reference*
                </label>
                <input
                  type="text"
                  value={payment.referenceNumber}
                  onChange={(e) => onChange("referenceNumber", e.target.value)}
                  placeholder="NETBANK 98213374"
                  className={inputClass(errors.referenceNumber)}
                />
                <FieldError message={errors.referenceNumber} />
              </div>
            </div>

            {/* Upload Receipt */}
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Upload Receipt*
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl px-4 py-8 text-center cursor-pointer transition-colors bg-white ${
                  errors.receipt
                    ? "border-[#ef4444]"
                    : "border-gray-200 hover:border-primary/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onReceiptSelect(file);
                  }}
                />
                {receiptFile || payment.receiptName || payment.receiptFilePath ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <div className="inline-flex items-center gap-2 text-sm font-medium text-text-dark max-w-full">
                      <FileText className="w-5 h-5 text-primary shrink-0" />
                      <span className="truncate">
                        {receiptFile?.name || payment.receiptName || "Receipt"}
                      </span>
                    </div>
                    {(receiptFile || payment.receiptFilePath) && (
                      <a
                        href={
                          receiptFile
                            ? URL.createObjectURL(receiptFile)
                            : resolveReceiptUrl(payment.receiptFilePath)
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#eef2ff] hover:bg-[#e0e7ff] text-primary text-xs font-semibold transition-colors shrink-0"
                        title="View receipt"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-[#eef2ff] flex items-center justify-center text-primary">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-xs sm:text-sm text-text-primary">
                      Drag &amp; drop your receipt or{" "}
                      <span className="text-primary font-semibold">
                        browse files
                      </span>
                    </p>
                  </div>
                )}
              </div>
              <FieldError message={errors.receipt} />
            </div>

            {/* Info Banner */}
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#eef4ff] border border-blue-100">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-text-primary leading-relaxed">
                Zannat verifies your transfer against our bank account.
                You&apos;ll be emailed once your payment and documents have been
                reviewed.
              </p>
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
            onClick={onSubmit}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4f6bf5] hover:bg-blue-600 text-white text-sm font-semibold transition-colors shadow-xs cursor-pointer disabled:opacity-60"
          >
            <span>{isSubmitting ? "Submitting..." : "Submit for Review"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
