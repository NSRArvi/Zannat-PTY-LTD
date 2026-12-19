"use client";

import { useState } from "react";
import {
  Ban,
  Check,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  X,
} from "lucide-react";

const DOC_REJECT_REASONS = [
  "Document is expired",
  "Unreadable or incomplete",
  "Name doesn't match the broker",
  "Other",
];

const REG_REJECT_REASONS = [
  "Credit Representative number could not be verified on ASIC",
  "Incomplete or invalid accreditation history",
  "Expired or missing Professional Indemnity insurance",
  "Business details / ABN could not be verified",
  "Other",
];

const CHANGE_SECTIONS = [
  { key: "personal", label: "Personal information" },
  { key: "business", label: "Business information" },
  { key: "professional", label: "Professional information" },
  { key: "documents", label: "Documents" },
];

export function RejectDocumentModal({
  doc,
  onClose,
  onConfirm,
  isSubmitting,
}) {
  const [reason, setReason] = useState(DOC_REJECT_REASONS[0]);
  const [note, setNote] = useState("");

  if (!doc) return null;

  const handleConfirm = () => {
    const combined = note.trim() ? `${reason}: ${note.trim()}` : reason;
    onConfirm(doc, combined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#ef4444]">
            <Ban className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-text-primary hover:text-text-dark rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Reject this document?
          </h3>
          <p className="text-xs sm:text-sm text-text-primary mt-1">
            {doc.label || doc.documentType} · {doc.fileName || "document.pdf"}
          </p>
        </div>

        {/* Reason Pills */}
        <div>
          <label className="block text-xs font-semibold text-text-dark mb-2">
            Reason <span className="text-[#ef4444]">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DOC_REJECT_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                  reason === r
                    ? "border-primary bg-[#eef2ff] text-primary"
                    : "border-gray-200 bg-white text-text-dark hover:bg-gray-50"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="block text-xs font-semibold text-text-dark mb-1.5">
            Message to broker
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="The policy shows an expiry of 12/04/2026. Please upload your current certificate."
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-text-dark placeholder:text-gray-400 outline-none focus:border-primary resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-[#ef4444] hover:bg-red-600 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? "Rejecting..." : "Reject Document"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RequestChangesModal({
  isOpen,
  brokerName,
  onClose,
  onConfirm,
  isSubmitting,
}) {
  const [selected, setSelected] = useState(["business", "documents"]);
  const [note, setNote] = useState("");

  if (!isOpen) return null;

  const firstName = (brokerName || "Broker").split(" ")[0];

  const toggle = (key) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleConfirm = () => {
    if (!note.trim()) return;
    const prefix =
      selected.length > 0 ? `[${selected.join(", ")}] ` : "";
    onConfirm(`${prefix}${note.trim()}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-full bg-[#fffbeb] flex items-center justify-center text-[#d97706]">
            <RotateCcw className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-text-primary hover:text-text-dark rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Request changes from {firstName}?
          </h3>
          <p className="text-xs sm:text-sm text-text-primary mt-1">
            The broker gets an email with your note and can update their
            application.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-text-dark mb-2.5">
            What needs changing?
          </label>
          <div className="grid grid-cols-2 gap-3">
            {CHANGE_SECTIONS.map((s) => (
              <label
                key={s.key}
                className="flex items-center gap-2.5 text-sm text-text-dark cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(s.key)}
                  onChange={() => toggle(s.key)}
                  className="w-4 h-4 rounded accent-[#4f6bf5] cursor-pointer"
                />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-text-dark mb-1.5">
            Note to broker <span className="text-[#ef4444]">*</span>
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Please add your ACN and re-upload your PI insurance certificate."
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-text-dark placeholder:text-gray-400 outline-none focus:border-primary resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting || !note.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Sending..." : "Send Request"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ApproveBrokerModal({
  isOpen,
  brokerName,
  brokerEmail,
  docsCount,
  amount,
  onClose,
  onConfirm,
  isSubmitting,
}) {
  const [showPublic, setShowPublic] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-full bg-[#f0fdf4] flex items-center justify-center text-[#16a34a]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-text-primary hover:text-text-dark rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Approve {brokerName}?
          </h3>
          <p className="text-xs sm:text-sm text-text-primary mt-1">
            All {docsCount} documents and the AUD ${amount} payment are
            verified.
          </p>
        </div>

        <div className="bg-[#f8f9fa] rounded-xl p-4 space-y-2.5 text-sm text-text-dark">
          <div className="flex items-center gap-2.5">
            <Check className="w-4 h-4 text-[#16a34a] shrink-0" />
            <span>Broker Portal access is unlocked</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Check className="w-4 h-4 text-[#16a34a] shrink-0" />
            <span>Approval email is sent to {brokerEmail}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Check className="w-4 h-4 text-[#16a34a] shrink-0" />
            <span>Decision is recorded in the audit log</span>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-text-dark cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showPublic}
            onChange={(e) => setShowPublic(e.target.checked)}
            className="w-4 h-4 rounded accent-[#4f6bf5] cursor-pointer"
          />
          <span>Show on &ldquo;Meet Our Brokers&rdquo; page (broker requested)</span>
        </label>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? "Approving..." : "Approve Broker"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RejectRegistrationModal({
  isOpen,
  brokerName,
  onClose,
  onConfirm,
  isSubmitting,
}) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!reason) return;
    const combined = message.trim() ? `${reason}: ${message.trim()}` : reason;
    onConfirm(combined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#ef4444]">
            <Ban className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-text-primary hover:text-text-dark rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Reject {brokerName}&apos;s registration?
          </h3>
          <p className="text-xs sm:text-sm text-text-primary mt-1">
            This closes the registration. The broker will receive an email with
            your reason.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-text-dark mb-1.5">
            Reason<span className="text-[#ef4444]">*</span>
          </label>
          <div className="relative">
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="appearance-none w-full bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm text-text-dark outline-none focus:border-primary cursor-pointer"
            >
              <option value="">Select a reason</option>
              {REG_REJECT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-text-dark mb-1.5">
            Message to broker
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a short explanation..."
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-text-dark placeholder:text-gray-400 outline-none focus:border-primary resize-none"
          />
          <p className="text-right text-[11px] text-text-primary mt-1">
            {message.length} / 500
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting || !reason}
            className="px-5 py-2.5 rounded-xl bg-[#ef4444] hover:bg-red-600 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Rejecting..." : "Reject Registration"}
          </button>
        </div>
      </div>
    </div>
  );
}
