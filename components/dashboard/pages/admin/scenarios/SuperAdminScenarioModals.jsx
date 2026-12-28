"use client";

import { useState } from "react";
import { ArrowRight, Ban, RefreshCw, Users, X } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "accepted", label: "Accepted" },
  { value: "in_progress", label: "In Progress" },
  { value: "submitted_to_lender", label: "Submitted to Lender" },
  { value: "conditional", label: "Conditional" },
  { value: "approved", label: "Approved" },
  { value: "settled", label: "Settled" },
  { value: "completed", label: "Completed" },
  { value: "declined", label: "Declined" },
];

const CANCEL_REASONS = [
  "Duplicate scenario",
  "Customer withdrew application",
  "Incorrect information provided",
  "Other",
];

export function ChangeStatusModal({
  isOpen,
  scenarioCode,
  currentStatusLabel,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [newStatus, setNewStatus] = useState("submitted_to_lender");
  const [reason, setReason] = useState("");

  if (!isOpen) return null;

  const newLabel =
    STATUS_OPTIONS.find((s) => s.value === newStatus)?.label || newStatus;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-full bg-[#eef2ff] text-primary flex items-center justify-center">
            <RefreshCw className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-primary hover:text-text-dark cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Change status of {scenarioCode}
          </h3>
          <p className="text-xs text-text-primary mt-1">
            The broker is notified and the change is added to the scenario history.
          </p>
        </div>

        <div className="bg-[#f8f9fa] rounded-xl p-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-text-primary mb-1">Current</p>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#818cf8] text-white">
              {currentStatusLabel}
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-text-primary" />
          <div>
            <p className="text-[11px] text-text-primary mb-1">New</p>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#111827] text-white">
              {newLabel}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1.5">
              New status<span className="text-red-500 ml-0.5">*</span>
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-text-dark outline-none focus:border-primary"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1.5">
              Reason<span className="text-red-500 ml-0.5">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Broker confirmed submission to ANZ by phone (ref ANZ-77821)."
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-text-dark outline-none focus:border-primary resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-text-dark hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting || !reason.trim()}
            onClick={() => onSubmit({ status: newStatus, reason: reason.trim() })}
            className="px-5 py-2.5 rounded-xl bg-[#4f6bf5] text-white text-sm font-semibold hover:bg-[#405bd8] disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Updating..." : "Update Status"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CancelScenarioModal({
  isOpen,
  scenarioCode,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [note, setNote] = useState("");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
            <Ban className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-primary hover:text-text-dark cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Cancel {scenarioCode}?
          </h3>
          <p className="text-xs text-text-primary mt-1">
            Cancelled is a final status. The broker is notified and the scenario
            becomes read-only.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1.5">
              Reason<span className="text-red-500 ml-0.5">*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-text-dark outline-none focus:border-primary"
            >
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1.5">
              Note
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Duplicate of SCN 1022 created by mistake."
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-text-dark outline-none focus:border-primary resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-text-dark hover:bg-gray-50 cursor-pointer"
          >
            Keep Scenario
          </button>
          <button
            type="button"
            disabled={isSubmitting || !reason}
            onClick={() => onSubmit({ reason, note: note.trim() })}
            className="px-5 py-2.5 rounded-xl bg-[#ef4444] text-white text-sm font-semibold hover:bg-red-600 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Cancelling..." : "Cancel Scenario"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReassignBrokerModal({
  isOpen,
  scenarioCode,
  brokers = [],
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [selectedBrokerId, setSelectedBrokerId] = useState(
    brokers[0]?.publicId || brokers[0]?.id || ""
  );
  const [reason, setReason] = useState("");

  if (!isOpen) return null;

  const activeId =
    selectedBrokerId || brokers[0]?.publicId || brokers[0]?.id || "";

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-full bg-[#eef2ff] text-primary flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-primary hover:text-text-dark cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-text-dark">
            Reassign {scenarioCode}
          </h3>
          <p className="text-xs text-text-primary mt-1">
            Choose an approved broker. Both brokers are notified and open work
            moves to the new broker.
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-text-dark">
            Approved brokers
          </p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {brokers.length === 0 ? (
              <p className="text-xs text-text-primary py-4 text-center">
                No approved brokers available.
              </p>
            ) : (
              brokers.map((b) => {
                const bid = b.publicId || b.id;
                const selected = String(activeId) === String(bid);
                const initials = (b.fullName || "BR")
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <button
                    key={bid}
                    type="button"
                    onClick={() => setSelectedBrokerId(bid)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-[#4f6bf5] bg-[#f8faff]"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        selected ? "border-[#4f6bf5]" : "border-gray-300"
                      }`}
                    >
                      {selected && (
                        <span className="w-2 h-2 rounded-full bg-[#4f6bf5]" />
                      )}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#e4e5fc] text-primary text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-dark truncate">
                        {b.fullName}
                      </p>
                      <p className="text-xs text-text-primary truncate">
                        {b.email}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-text-dark mb-1.5">
            Reason<span className="text-red-500 ml-0.5">*</span>
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Michael is on leave until January."
            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-text-dark outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-text-dark hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting || !activeId || !reason.trim()}
            onClick={() =>
              onSubmit({ brokerId: activeId, reason: reason.trim() })
            }
            className="px-5 py-2.5 rounded-xl bg-[#4f6bf5] text-white text-sm font-semibold hover:bg-[#405bd8] disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Reassigning..." : "Reassign"}
          </button>
        </div>
      </div>
    </div>
  );
}
