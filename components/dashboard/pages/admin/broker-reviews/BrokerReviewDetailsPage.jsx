"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  RotateCcw,
} from "lucide-react";
import {
  getAdminBrokerApplicationById,
  reviewBrokerDocument,
  reviewBrokerPayment,
  submitBrokerDecision,
} from "@/lib/api/adminAuth";
import { useToast } from "@/components/ui/ToastProvider";
import {
  ApproveBrokerModal,
  RejectDocumentModal,
  RejectRegistrationModal,
  RequestChangesModal,
} from "./ReviewModals";

const DOC_LABELS = {
  photo_id: "Driver Licence (photo ID)",
  credit_licence: "Credit Representative Certificate",
  association_certificate: "MFAA / FBAA Membership Certificate",
  pi_insurance: "Professional Indemnity Insurance",
};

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
    month: "short",
    year: "numeric",
  });
}

function resolveFileUrl(doc) {
  const raw =
    doc?.fileUrl || doc?.url || doc?.documentUrl || doc?.filePath || doc?.path;
  if (!raw) return null;
  if (/^(https?:|blob:|data:)/i.test(raw)) return raw;
  const origin = (
    process.env.NEXT_PUBLIC_API_URL || "https://zannat.nsrdev.com/api/v1"
  ).replace(/\/api\/v1\/?$/, "");
  return `${origin}${raw.startsWith("/") ? raw : `/${raw}`}`;
}

export default function BrokerReviewDetailsPage({ brokerId }) {
  const { toast } = useToast();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Modals
  const [rejectDocTarget, setRejectDocTarget] = useState(null);
  const [showRequestChanges, setShowRequestChanges] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const loadDetails = useCallback(async () => {
    try {
      const res = await getAdminBrokerApplicationById(brokerId);
      setData(res?.data || res);
    } catch (err) {
      toast.error(err?.message || "Failed to load broker application.");
    } finally {
      setIsLoading(false);
    }
  }, [brokerId, toast]);

  useEffect(() => {
    if (!brokerId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getAdminBrokerApplicationById(brokerId);
        if (!cancelled) setData(res?.data || res);
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load broker application.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [brokerId, toast]);

  const handleApproveDocument = async (doc) => {
    setActionLoading(true);
    try {
      await reviewBrokerDocument(brokerId, doc.id, { status: "verified" });
      toast.success(`${DOC_LABELS[doc.documentType] || "Document"} approved.`);
      await loadDetails();
    } catch (err) {
      toast.error(err?.message || "Failed to approve document.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectDocument = async (doc, adminNote) => {
    setActionLoading(true);
    try {
      await reviewBrokerDocument(brokerId, doc.id, {
        status: "rejected",
        adminNote,
      });
      toast.success("Document rejected and note saved.");
      setRejectDocTarget(null);
      await loadDetails();
    } catch (err) {
      toast.error(err?.message || "Failed to reject document.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifyPayment = async (paymentId) => {
    if (!paymentId) return;
    setActionLoading(true);
    try {
      await reviewBrokerPayment(brokerId, paymentId, { status: "verified" });
      toast.success("Payment verified.");
      await loadDetails();
    } catch (err) {
      toast.error(err?.message || "Failed to verify payment.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecision = async (decision, reason) => {
    setActionLoading(true);
    try {
      await submitBrokerDecision(brokerId, {
        decision,
        ...(reason ? { reason } : {}),
      });
      if (decision === "approve") {
        toast.success("Broker approved · portal unlocked and email sent.");
        setShowApproveModal(false);
      } else if (decision === "action_required") {
        toast.success("Change request sent to broker.");
        setShowRequestChanges(false);
      } else {
        toast.success("Registration rejected and broker notified.");
        setShowRejectModal(false);
      }
      await loadDetails();
    } catch (err) {
      toast.error(err?.message || "Failed to submit decision.");
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-sm text-text-primary">
        Loading broker application details...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-sm text-text-primary">Application not found.</p>
        <Link
          href="/dashboard/broker-reviews"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Broker Reviews</span>
        </Link>
      </div>
    );
  }

  const broker = data.broker || data;
  const personal = data.personalProfile || data.personal || data.profile || broker;
  const business = data.businessProfile || data.business || data.profile || {};
  const professional =
    data.professionalProfile || data.professional || data.profile || {};
  const documents = Array.isArray(data.documents) ? data.documents : [];
  const payment =
    data.latestPayment ||
    data.payment ||
    (Array.isArray(data.joiningFeePayments) && data.joiningFeePayments.length > 0
      ? data.joiningFeePayments[0]
      : null);
  const timeline = Array.isArray(data.timeline) ? data.timeline : [];

  const fullName = broker.fullName || personal.fullName || "Broker";
  const email = broker.email || personal.email || "";
  const onboardingStatus = broker.onboardingStatus || data.onboardingStatus || "under_review";
  const isApproved = onboardingStatus === "approved";

  const approvedDocsCount = documents.filter(
    (d) => (d.status || "").toLowerCase() === "verified" || (d.status || "").toLowerCase() === "approved"
  ).length;
  const totalDocsCount = documents.length || 4;
  const allDocsApproved = totalDocsCount > 0 && approvedDocsCount === totalDocsCount;
  const isPaymentVerified =
    (payment?.status || "").toLowerCase() === "verified" ||
    (payment?.status || "").toLowerCase() === "approved";

  const statusPill = isApproved
    ? { label: "Approved", cls: "bg-[#22c55e] text-white" }
    : onboardingStatus === "rejected"
    ? { label: "Rejected", cls: "bg-[#ef4444] text-white" }
    : onboardingStatus === "action_required"
    ? { label: "Changes Requested", cls: "bg-[#f5aa5c] text-white" }
    : { label: "In Review", cls: "bg-[#818cf8] text-white" };

  return (
    <section className="space-y-6">
      {/* Back breadcrumb */}
      <Link
        href="/dashboard/broker-reviews"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary hover:text-text-dark transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Broker Reviews</span>
        <span>›</span>
        <span className="text-text-dark">{fullName}</span>
      </Link>

      {/* Top Broker Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#e4e5fc] text-primary font-bold text-base flex items-center justify-center shrink-0">
            {getInitials(fullName)}
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-text-dark leading-tight">
                {fullName}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${statusPill.cls}`}
              >
                {statusPill.label}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-primary mt-1">
              Submitted{" "}
              {formatDate(
                broker.onboardingSubmittedAt ||
                  broker.submittedAt ||
                  broker.createdAt
              )}
              {business.companyName ? ` · ${business.companyName}` : ""}
              {business.suburb
                ? ` · ${business.suburb}, ${business.state || ""}`
                : ""}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        {!isApproved && onboardingStatus !== "rejected" && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowRequestChanges(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Request Changes</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRejectModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#fecaca] bg-white hover:bg-[#fef2f2] text-[#dc2626] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Ban className="w-4 h-4" />
              <span>Reject</span>
            </button>

            <button
              type="button"
              onClick={() => setShowApproveModal(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve Broker</span>
            </button>
          </div>
        )}
      </div>

      {/* 4-Step Progress Bar */}
      <div className="bg-white rounded-2xl border border-gray-200/80 px-6 py-4 shadow-2xs overflow-x-auto">
        <div className="grid grid-cols-4 gap-4 min-w-[640px]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#dcfce7] text-[#16a34a] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-text-dark">Information</p>
              <p className="text-[11px] text-text-primary">
                Personal, business and professional
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                allDocsApproved
                  ? "bg-[#dcfce7] text-[#16a34a]"
                  : "bg-[#fef3c7] text-[#d97706]"
              }`}
            >
              {allDocsApproved ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-text-dark">Documents</p>
              <p className="text-[11px] text-text-primary">
                {approvedDocsCount} of {totalDocsCount} approved
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                isPaymentVerified
                  ? "bg-[#dcfce7] text-[#16a34a]"
                  : "bg-[#fef3c7] text-[#d97706]"
              }`}
            >
              {isPaymentVerified ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-text-dark">Payment</p>
              <p className="text-[11px] text-text-primary">
                AUD ${payment?.amount ?? 400}{" "}
                {isPaymentVerified ? "verified" : "pending"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                isApproved
                  ? "bg-[#dcfce7] text-[#16a34a]"
                  : "bg-[#eef2ff] text-primary"
              }`}
            >
              {isApproved ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-text-dark">Decision</p>
              <p className="text-[11px] text-text-primary">
                {isApproved
                  ? `Approved ${formatDate(broker.approvedAt || broker.updatedAt)}`
                  : "Waiting for your decision"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Personal Information */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">
              Personal Information
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">Full name</p>
                <p className="font-semibold text-text-dark mt-0.5">{fullName}</p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Email</p>
                <p className="font-semibold text-text-dark mt-0.5 break-all">
                  {email || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Phone</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {personal.phone || broker.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Date of birth</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {formatDate(personal.dob)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">ID number</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {personal.idNumber || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">ID expiry</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {formatDate(personal.idExpiryDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Business Information */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">
              Business Information
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">Business name</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {business.companyName || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">ABN</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {business.abn || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">ACN</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {business.acn || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Business phone</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {business.businessPhone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Website</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {business.website || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Address</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {[business.suburb, business.state, business.postcode]
                    .filter(Boolean)
                    .join(" ") || "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">
              Professional Information
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">Licensee</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {professional.aggregatorName || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Licence expiry</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {formatDate(professional.licenceExpiryDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Membership</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {[
                    professional.industryAssociation,
                    professional.membershipNumber,
                  ]
                    .filter(Boolean)
                    .join(" ") || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Experience</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {professional.yearsOfExperience || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Specialisations</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {Array.isArray(professional.specialisations) &&
                  professional.specialisations.length > 0
                    ? professional.specialisations
                        .map((s) => s.loanCategory?.name || s.name || s)
                        .filter(Boolean)
                        .join(" · ")
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">ACR / ACL Number</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {professional.aclOrCrnNumber || "—"}
                </p>
              </div>
            </div>

            {professional.bio && (
              <div className="pt-1">
                <p className="text-xs text-text-primary mb-1">Bio</p>
                <p className="text-sm font-medium text-text-dark leading-relaxed">
                  {professional.bio}
                </p>
              </div>
            )}
          </div>

          {/* Documents */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <div>
              <h2 className="text-base font-bold text-text-dark">Documents</h2>
              <p className="text-xs text-text-primary mt-0.5">
                Approve each document or reject it with a reason so the broker
                knows what to re-upload.
              </p>
            </div>

            <div className="space-y-3">
              {documents.length === 0 ? (
                <p className="text-sm text-text-primary py-4">
                  No documents uploaded yet.
                </p>
              ) : (
                documents.map((doc) => {
                  const docStatus = (doc.status || "pending").toLowerCase();
                  const isDocApproved =
                    docStatus === "verified" || docStatus === "approved";
                  const isDocRejected = docStatus === "rejected";
                  const fileUrl = resolveFileUrl(doc);

                  return (
                    <div
                      key={doc.id || doc.documentType}
                      className={`rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
                        !isDocApproved && !isDocRejected
                          ? "bg-[#fffbeb]/70 border-[#fde68a]"
                          : "bg-[#f8f9fa] border-gray-100"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-primary shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-text-dark truncate">
                            {DOC_LABELS[doc.documentType] ||
                              doc.label ||
                              doc.documentType}
                          </p>
                          <p className="text-xs text-text-primary truncate">
                            {doc.originalFileName ||
                              doc.fileName ||
                              "document.pdf"}
                            {doc.expiryDate
                              ? ` · expires ${formatDate(doc.expiryDate)}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {fileUrl && (
                          <>
                            <a
                              href={fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-text-primary hover:text-primary rounded-lg hover:bg-white transition-colors"
                              title="View document"
                            >
                              <Eye className="w-4 h-4" />
                            </a>
                            <a
                              href={fileUrl}
                              download
                              className="p-2 text-text-primary hover:text-primary rounded-lg hover:bg-white transition-colors"
                              title="Download document"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          </>
                        )}

                        {isDocApproved ? (
                          <span className="px-3 py-1 rounded-full bg-[#dcfce7] text-[#16a34a] text-xs font-semibold">
                            • Approved
                          </span>
                        ) : isDocRejected ? (
                          <span className="px-3 py-1 rounded-full bg-[#fef2f2] text-[#dc2626] text-xs font-semibold">
                            • Rejected
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => setRejectDocTarget(doc)}
                              className="px-3.5 py-1.5 rounded-lg border border-[#fecaca] bg-white hover:bg-[#fef2f2] text-[#dc2626] text-xs font-semibold cursor-pointer"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleApproveDocument(doc)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#22c55e] hover:bg-green-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Joining Fee */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">Joining Fee</h2>
            <div className="bg-[#f8f9fa] rounded-xl p-4 divide-y divide-gray-200/70 text-sm">
              <div className="py-2 first:pt-0">
                <p className="text-xs text-text-primary">Amount</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {payment?.currency || "AUD"} ${payment?.amount ?? 400}
                </p>
              </div>
              <div className="py-2">
                <p className="text-xs text-text-primary">Status</p>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    isPaymentVerified
                      ? "bg-[#22c55e] text-white"
                      : "bg-[#fef3c7] text-[#d97706]"
                  }`}
                >
                  {isPaymentVerified ? "Verified" : payment?.status || "Pending"}
                </span>
              </div>
              <div className="py-2">
                <p className="text-xs text-text-primary">Zannat reference</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {data.joiningFeeConfig?.paymentReference ||
                    broker.brokerCode ||
                    "—"}
                </p>
              </div>
              <div className="py-2">
                <p className="text-xs text-text-primary">Bank reference</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {payment?.referenceNumber || "—"}
                </p>
              </div>
              {payment?.receiptFilePath && (
                <div className="py-2 last:pb-0">
                  <p className="text-xs text-text-primary">Payment Receipt</p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="font-medium text-text-dark text-xs truncate">
                      {payment.originalFileName || "Receipt"}
                    </span>
                    <a
                      href={resolveFileUrl({ filePath: payment.receiptFilePath })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:border-primary text-primary text-xs font-semibold shrink-0 transition-colors"
                      title="View receipt"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {payment && !isPaymentVerified && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleVerifyPayment(payment.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#22c55e] hover:bg-green-600 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                Verify Payment
              </button>
            )}

            <Link
              href="/dashboard/payments"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <span>Open in Payments</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Review Timeline */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">
              Review Timeline
            </h2>
            <div className="space-y-4">
              {(timeline.length > 0
                ? timeline
                : [
                    {
                      title: "Registration submitted",
                      date: formatDate(broker.createdAt),
                      color: "bg-[#4f6bf5]",
                    },
                    {
                      title: `${approvedDocsCount} documents approved`,
                      date: formatDate(broker.updatedAt),
                      color: "bg-[#22c55e]",
                    },
                  ]
              ).map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span
                    className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                      item.color || "bg-[#22c55e]"
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold text-text-dark leading-tight">
                      {item.title || item.label}
                    </p>
                    <p className="text-xs text-text-primary mt-0.5">
                      {item.date || item.meta || ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Before you decide */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-2 shadow-2xs">
            <h2 className="text-base font-bold text-text-dark">
              Before you decide
            </h2>
            <p className="text-xs text-text-primary leading-relaxed">
              Approve unlocks the Broker Portal and emails the broker. Reject
              and Request Changes always need a reason and notify the broker.
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <RejectDocumentModal
        doc={rejectDocTarget}
        onClose={() => setRejectDocTarget(null)}
        onConfirm={handleRejectDocument}
        isSubmitting={actionLoading}
      />

      <RequestChangesModal
        isOpen={showRequestChanges}
        brokerName={fullName}
        onClose={() => setShowRequestChanges(false)}
        onConfirm={(note) => handleDecision("action_required", note)}
        isSubmitting={actionLoading}
      />

      <ApproveBrokerModal
        isOpen={showApproveModal}
        brokerName={fullName}
        brokerEmail={email}
        docsCount={totalDocsCount}
        amount={payment?.amount ?? 400}
        onClose={() => setShowApproveModal(false)}
        onConfirm={() => handleDecision("approve")}
        isSubmitting={actionLoading}
      />

      <RejectRegistrationModal
        isOpen={showRejectModal}
        brokerName={fullName}
        onClose={() => setShowRejectModal(false)}
        onConfirm={(reason) => handleDecision("reject", reason)}
        isSubmitting={actionLoading}
      />
    </section>
  );
}
