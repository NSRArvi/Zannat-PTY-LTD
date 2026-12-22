"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Download,
  FileText,
  X,
} from "lucide-react";
import {
  getAdminPaymentById,
  reviewBrokerPayment,
} from "@/lib/api/adminAuth";
import { resolveAssetUrl } from "@/lib/api/client";
import { useToast } from "@/components/ui/ToastProvider";

const REJECT_REASONS = [
  "Wrong amount",
  "Transfer not found",
  "Proof unreadable",
  "Reference missing",
];

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatDateTime(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function PaymentDetailsPage({ paymentId }) {
  const { toast } = useToast();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [checks, setChecks] = useState({
    amountMatches: true,
    referenceMatches: true,
    transferFound: false,
  });

  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [modalConfirmedTransfer, setModalConfirmedTransfer] = useState(true);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState(REJECT_REASONS[1]);
  const [rejectNote, setRejectNote] = useState("");

  useEffect(() => {
    if (!paymentId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getAdminPaymentById(paymentId);
        if (!cancelled) setData(res?.data || res);
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load payment details.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [paymentId, toast]);

  const reloadPayment = async () => {
    const res = await getAdminPaymentById(paymentId);
    setData(res?.data || res);
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-sm text-text-primary">
        Loading payment details...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-sm text-text-primary">Payment record not found.</p>
        <Link
          href="/dashboard/payments"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Payments</span>
        </Link>
      </div>
    );
  }

  const payment = data.payment || data;
  const broker = data.broker || payment.broker || {};
  const brokerId = payment.brokerId || broker.id;
  const brokerName = broker.fullName || "Broker";
  const companyName =
    broker.businessProfile?.companyName || broker.companyName || "";
  const zannatRef = broker.brokerCode || data.zannatReference || `PAY-${payment.id}`;
  const bankRef = payment.referenceNumber || "—";
  const amount = payment.amount ?? 400;
  const currency = payment.currency || "AUD";
  const expectedAmount = data.joiningFeeConfig?.amount ?? 400;
  const paidInto = data.joiningFeeConfig?.accountNumber
    ? `Zannat · ${data.joiningFeeConfig.accountNumber}`
    : "Zannat · •••• 5678";

  const status = (payment.status || "pending").toLowerCase();
  const isVerified = status === "verified" || status === "approved";
  const isRejected = status === "rejected";

  const receiptUrl = resolveAssetUrl(
    payment.receiptFilePath || payment.receiptUrl
  );
  const isImageReceipt = /\.(png|jpe?g|webp|gif)$/i.test(
    payment.receiptFilePath || payment.originalFileName || ""
  );

  const handleVerify = async () => {
    if (!brokerId) {
      toast.error("Missing broker ID for this payment.");
      return;
    }
    setActionLoading(true);
    try {
      await reviewBrokerPayment(brokerId, payment.id, { status: "verified" });
      toast.success(`Payment verified · ${brokerName} has been notified`);
      setShowVerifyModal(false);
      setChecks((prev) => ({ ...prev, transferFound: true }));
      await reloadPayment();
    } catch (err) {
      toast.error(err?.message || "Failed to verify payment.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!brokerId) {
      toast.error("Missing broker ID for this payment.");
      return;
    }
    const adminNote = rejectNote.trim()
      ? `${rejectReason}: ${rejectNote.trim()}`
      : rejectReason;

    setActionLoading(true);
    try {
      await reviewBrokerPayment(brokerId, payment.id, {
        status: "rejected",
        adminNote,
      });
      toast.success("Payment rejected and broker notified.");
      setShowRejectModal(false);
      await reloadPayment();
    } catch (err) {
      toast.error(err?.message || "Failed to reject payment.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Breadcrumb */}
      <Link
        href="/dashboard/payments"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary hover:text-text-dark transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Payments</span>
        <span>›</span>
        <span className="text-text-dark">{zannatRef}</span>
      </Link>

      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#e4e5fc] text-primary font-bold text-base flex items-center justify-center shrink-0">
            {getInitials(brokerName)}
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-text-dark leading-tight">
                {brokerName} · Joining Fee
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isVerified
                    ? "bg-[#22c55e] text-white"
                    : isRejected
                    ? "bg-[#ef4444] text-white"
                    : "bg-[#f5aa5c] text-white"
                }`}
              >
                {isVerified
                  ? "Verified"
                  : isRejected
                  ? "Rejected"
                  : "To Verify"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-primary mt-1">
              {companyName ? `${companyName} · ` : ""}
              submitted {formatDateTime(payment.createdAt)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isVerified ? (
            <Link
              href={`/dashboard/broker-reviews/${brokerId}`}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark text-sm font-semibold transition-colors"
            >
              Back to Broker Review
            </Link>
          ) : (
            !isRejected && (
              <>
                <button
                  type="button"
                  onClick={() => setShowRejectModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#fecaca] bg-white hover:bg-[#fef2f2] text-[#dc2626] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Ban className="w-4 h-4" />
                  <span>Reject Payment</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowVerifyModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all shadow-xs cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark as Verified</span>
                </button>
              </>
            )
          )}
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Payment Proof (7 cols) */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-text-dark">
                Payment Proof
              </h2>
              <p className="text-xs text-text-primary mt-0.5">
                {payment.originalFileName || "receipt"}
              </p>
            </div>

            {receiptUrl && (
              <a
                href={receiptUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            )}
          </div>

          <div className="bg-[#f8f9fa] rounded-2xl p-6 flex items-center justify-center min-h-[380px]">
            {receiptUrl ? (
              isImageReceipt ? (
                <img
                  src={receiptUrl}
                  alt="Payment Receipt"
                  className="max-h-[460px] w-auto rounded-xl shadow-sm object-contain"
                />
              ) : (
                <iframe
                  src={receiptUrl}
                  title="Payment Receipt PDF"
                  className="w-full h-[460px] rounded-xl border border-gray-200 bg-white"
                />
              )
            ) : (
              <div className="text-center space-y-2 text-text-primary">
                <FileText className="w-10 h-10 mx-auto text-gray-300" />
                <p className="text-sm">No receipt file available.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Payment Details + Match Check + History (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          {/* Payment Details */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">
              Payment Details
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">Amount</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {currency} ${amount}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Expected</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {currency} ${expectedAmount}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Zannat reference</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {zannatRef}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Bank reference</p>
                <p className="font-semibold text-text-dark mt-0.5">{bankRef}</p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Transfer date</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {formatDate(payment.transferDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Paid into</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {paidInto}
                </p>
              </div>
            </div>
          </div>

          {/* Match Check */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <div>
              <h2 className="text-base font-bold text-text-dark">Match Check</h2>
              <p className="text-xs text-text-primary mt-0.5">
                Confirm each item against the bank statement.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  key: "amountMatches",
                  label: `Amount matches ${currency} $${expectedAmount}`,
                },
                {
                  key: "referenceMatches",
                  label: `Reference matches ${zannatRef}`,
                },
                {
                  key: "transferFound",
                  label: "Transfer found in Zannat bank account",
                },
              ].map((item) => {
                const checked = isVerified || checks[item.key];
                return (
                  <label
                    key={item.key}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                      checked
                        ? "bg-[#f0fdf4] border-[#bbf7d0] text-text-dark"
                        : "bg-[#f8f9fa] border-gray-100 text-text-dark"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isVerified}
                      onChange={(e) =>
                        setChecks((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded accent-[#4f6bf5] cursor-pointer"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* History */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">History</h2>
            <div className="space-y-3">
              {isVerified && (
                <div className="flex items-start gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-text-dark">
                      Verified · email sent
                    </p>
                    <p className="text-xs text-text-primary mt-0.5">
                      {formatDateTime(payment.verifiedAt || payment.updatedAt)}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5aa5c] mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-text-dark">
                    Proof submitted by {brokerName}
                  </p>
                  <p className="text-xs text-text-primary mt-0.5">
                    {formatDateTime(payment.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verify Payment Modal */}
      {showVerifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setShowVerifyModal(false)}
          />
          <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-full bg-[#f0fdf4] flex items-center justify-center text-[#16a34a]">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowVerifyModal(false)}
                className="p-1.5 text-text-primary hover:text-text-dark rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-text-dark">
                Mark this payment as verified?
              </h3>
              <p className="text-xs sm:text-sm text-text-primary mt-1">
                {currency} ${amount} from {brokerName} · {zannatRef}. The broker
                is notified and their review can continue.
              </p>
            </div>

            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#f8f9fa] border border-gray-100 text-sm text-text-dark cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modalConfirmedTransfer}
                onChange={(e) => setModalConfirmedTransfer(e.target.checked)}
                className="w-4 h-4 rounded accent-[#4f6bf5] cursor-pointer"
              />
              <span>I found this transfer in the Zannat bank account</span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowVerifyModal(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleVerify}
                disabled={actionLoading || !modalConfirmedTransfer}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? "Verifying..." : "Verify Payment"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Payment Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setShowRejectModal(false)}
          />
          <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#ef4444]">
                <Ban className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="p-1.5 text-text-primary hover:text-text-dark rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-text-dark">
                Reject this payment?
              </h3>
              <p className="text-xs sm:text-sm text-text-primary mt-1">
                {brokerName} will be emailed your reason and can submit new
                proof.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-2">
                Reason <span className="text-[#ef4444]">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {REJECT_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRejectReason(r)}
                    className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                      rejectReason === r
                        ? "border-primary bg-[#eef2ff] text-primary"
                        : "border-gray-200 bg-white text-text-dark hover:bg-gray-50"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1.5">
                Message to broker
              </label>
              <textarea
                rows={3}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="We couldn't find this transfer in our account yet. Please check the BSB and account number and upload a new receipt."
                className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-text-dark placeholder:text-gray-400 outline-none focus:border-primary resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={actionLoading}
                className="px-5 py-2.5 rounded-xl bg-[#ef4444] hover:bg-red-600 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {actionLoading ? "Rejecting..." : "Reject Payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
