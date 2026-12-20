"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Upload,
  XCircle,
} from "lucide-react";

export default function OnboardingStatusView({
  status,
  broker,
  statusData,
  onGoToStep,
  onResubmit,
  onSignOut,
  isResubmitting,
}) {
  const firstName = (broker?.fullName || "Broker").split(" ")[0];
  const email = broker?.email || "";

  const DOC_LABELS = {
    photo_id: "Photo ID",
    credit_licence: "Credit Licence / ACR Certificate",
    association_certificate: "Accreditation Certificate",
    pi_insurance: "Professional Indemnity Insurance",
  };

  const profile = statusData?.profile || statusData || {};
  const personalProfile =
    profile.personalProfile || statusData?.personalProfile;
  const businessProfile =
    profile.businessProfile || statusData?.businessProfile;
  const professionalProfile =
    profile.professionalProfile || statusData?.professionalProfile;

  const profileItems = [
    personalProfile && {
      key: "profile-personal",
      title: "Personal Information",
      status: personalProfile.status || "pending",
      reason: personalProfile.adminNote || "",
      actionLabel: "Update",
      targetStep: 1,
    },
    businessProfile && {
      key: "profile-business",
      title: "Business Information",
      status: businessProfile.status || "pending",
      reason: businessProfile.adminNote || "",
      actionLabel: "Update",
      targetStep: 2,
    },
    professionalProfile && {
      key: "profile-professional",
      title: "Professional Information",
      status: professionalProfile.status || "pending",
      reason: professionalProfile.adminNote || "",
      actionLabel: "Update",
      targetStep: 3,
    },
  ].filter(Boolean);

  const rawDocs = Array.isArray(statusData?.documents)
    ? statusData.documents
    : Array.isArray(statusData?.profile?.documents)
    ? statusData.profile.documents
    : Array.isArray(statusData?.broker?.documents)
    ? statusData.broker.documents
    : [];

  const docItems = rawDocs.map((d) => ({
    key: `doc-${d.id || d.documentType}`,
    title: DOC_LABELS[d.documentType] || d.label || d.documentType,
    status: d.status || "pending",
    reason: d.adminNote || d.rejectionReason || "",
    actionLabel: "Re-upload",
    targetStep: 4,
  }));

  const latestPayment =
    statusData?.latestPayment ||
    statusData?.payment ||
    statusData?.profile?.latestPayment ||
    (Array.isArray(statusData?.joiningFeePayments) &&
    statusData.joiningFeePayments.length > 0
      ? statusData.joiningFeePayments[0]
      : Array.isArray(statusData?.profile?.joiningFeePayments) &&
        statusData.profile.joiningFeePayments.length > 0
      ? statusData.profile.joiningFeePayments[0]
      : null);

  const paymentItems = latestPayment
    ? [
        {
          key: `payment-${latestPayment.id || "latest"}`,
          title: "Payment Proof",
          status: latestPayment.status || "pending",
          reason:
            latestPayment.adminNote || latestPayment.rejectionReason || "",
          actionLabel: "Re-submit",
          targetStep: 5,
        },
      ]
    : [];

  const allItems = [...profileItems, ...docItems, ...paymentItems];
  const hasRejectedItem = allItems.some(
    (i) => (i.status || "").toLowerCase() === "rejected"
  );

  // 1. UNDER REVIEW (only when no individual item is rejected)
  if (status === "under_review" && !hasRejectedItem) {
    const timeline = statusData?.timeline || [
      { label: "Account created", state: "done", meta: "Completed" },
      { label: "Profile & documents submitted", state: "done", meta: "Completed" },
      { label: "Payment proof submitted", state: "done", meta: "Completed" },
      { label: "Payment verification", state: "in_progress", meta: "In progress" },
      { label: "Admin review & approval", state: "waiting", meta: "Waiting" },
    ];

    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200/80 p-8 sm:p-10 shadow-2xs space-y-6">
        <div className="w-12 h-12 rounded-full bg-[#eef2ff] flex items-center justify-center text-primary">
          <Clock className="w-6 h-6" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-text-dark">
            Your application is under review
          </h2>
          <p className="text-sm text-text-primary mt-2 leading-relaxed">
            Thanks, {firstName}. The Zannat team is reviewing your information,
            documents and payment. We&apos;ll email you at{" "}
            <span className="font-medium text-text-dark">{email}</span> once a
            decision is made.
          </p>
        </div>

        {/* Timeline */}
        <div className="bg-[#f8f9fa] rounded-2xl p-5 sm:p-6 space-y-4">
          {timeline.map((item, idx) => {
            const isDone =
              item.state === "done" ||
              item.status === "completed" ||
              item.completed;
            const isInProgress =
              item.state === "in_progress" || item.status === "in_progress";

            return (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  {isDone ? (
                    <span className="w-5 h-5 rounded-full bg-[#22c55e] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  ) : isInProgress ? (
                    <span className="w-5 h-5 rounded-full bg-[#4f6bf5] text-white flex items-center justify-center shrink-0">
                      <Clock className="w-3 h-3" />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full border-2 border-gray-300 bg-white shrink-0" />
                  )}

                  <span
                    className={
                      isDone || isInProgress
                        ? "font-semibold text-text-dark"
                        : "text-text-primary"
                    }
                  >
                    {item.label || item.title}
                  </span>
                </div>

                <span
                  className={`text-xs font-medium shrink-0 ${
                    isInProgress ? "text-primary" : "text-text-primary"
                  }`}
                >
                  {item.meta || item.date || item.statusText || ""}
                </span>
              </div>
            );
          })}
        </div>

        <div>
          <Link
            href="#"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>
    );
  }

  // 2. ACTION REQUIRED (or any item in documents/profile/payment is rejected)
  if (status === "action_required" || hasRejectedItem) {
    const getBadgeStyle = (itemStatus) => {
      const s = (itemStatus || "").toLowerCase();
      if (s === "verified" || s === "approved") {
        return { label: "Verified", cls: "bg-[#dcfce7] text-[#16a34a]" };
      }
      if (s === "rejected") {
        return { label: "Rejected", cls: "bg-[#fef2f2] text-[#dc2626]" };
      }
      if (s === "uploaded") {
        return { label: "Uploaded", cls: "bg-[#eef2ff] text-primary" };
      }
      return {
        label: itemStatus || "Pending",
        cls: "bg-[#fef3c7] text-[#d97706]",
      };
    };

    const rejectedCount = allItems.filter(
      (i) => (i.status || "").toLowerCase() === "rejected"
    ).length;

    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200/80 p-8 sm:p-10 shadow-2xs space-y-6">
        <div className="w-12 h-12 rounded-full bg-[#fffbeb] flex items-center justify-center text-[#d97706]">
          <AlertCircle className="w-6 h-6" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-text-dark">
            Action needed on your application
          </h2>
          <p className="text-sm text-text-primary mt-2 leading-relaxed">
            {rejectedCount === 1
              ? "1 item needs your attention before we can continue the review."
              : rejectedCount > 1
              ? `${rejectedCount} items need your attention before we can continue the review.`
              : "Please review the requested changes below."}{" "}
            Fix them and resubmit — everything else is saved.
          </p>
        </div>

        <div className="space-y-3">
          {allItems.length > 0 ? (
            allItems.map((item) => {
              const badge = getBadgeStyle(item.status);
              const isRejected =
                (item.status || "").toLowerCase() === "rejected";

              return (
                <div
                  key={item.key}
                  className="bg-[#f8f9fa] border border-gray-200/70 rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-text-dark">
                        {item.title}
                      </h4>
                      {isRejected && item.reason && (
                        <p className="text-xs text-text-primary mt-1 leading-relaxed">
                          Reason: {item.reason}
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 capitalize ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  {isRejected && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onGoToStep?.(item.targetStep)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{item.actionLabel}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="bg-[#f8f9fa] border border-gray-200/70 rounded-2xl p-4 sm:p-5 space-y-3">
              <p className="text-sm font-medium text-text-dark">
                {statusData?.rejectionReason ||
                  broker?.rejectionReason ||
                  "Please review and update your application details."}
              </p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onGoToStep?.(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Update Application</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={onResubmit}
            disabled={isResubmitting}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all shadow-xs cursor-pointer disabled:opacity-60"
          >
            {isResubmitting ? "Resubmitting..." : "Resubmit for Review"}
          </button>
        </div>
      </div>
    );
  }

  // 3. APPROVED
  if (status === "approved") {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200/80 p-8 sm:p-10 shadow-2xs space-y-6">
        <div className="w-12 h-12 rounded-full bg-[#f0fdf4] flex items-center justify-center text-[#16a34a]">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-text-dark">
            Welcome to Zannat, {firstName}!
          </h2>
          <p className="text-sm text-text-primary mt-2 leading-relaxed">
            Your broker account has been approved. You can now receive customer
            scenarios, send proposals and manage your work from the broker
            portal.
          </p>
        </div>

        <div className="bg-[#f8f9fa] rounded-xl px-4 py-3.5 text-xs sm:text-sm text-text-primary">
          Approval email sent to{" "}
          <span className="font-medium text-text-dark">{email}</span>
        </div>

        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all shadow-xs"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 4. REJECTED
  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200/80 p-8 sm:p-10 shadow-2xs space-y-6">
      <div className="w-12 h-12 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#ef4444]">
        <XCircle className="w-6 h-6" />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-text-dark">
          Your application was not approved
        </h2>
        <p className="text-sm text-text-primary mt-2 leading-relaxed">
          After reviewing your details, the Zannat team couldn&apos;t approve
          your broker account at this time.
        </p>
      </div>

      <div className="bg-[#f8f9fa] border border-gray-100 rounded-xl p-4 space-y-1">
        <p className="text-xs text-text-primary font-medium">
          Reason from Zannat
        </p>
        <p className="text-sm font-semibold text-text-dark leading-relaxed">
          {statusData?.rejectionReason ||
            "The Credit Representative number provided could not be verified on the ASIC register."}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="#"
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 text-white text-sm font-semibold transition-all shadow-xs"
        >
          Contact Support
        </Link>

        <button
          type="button"
          onClick={onSignOut}
          className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark text-sm font-semibold transition-colors cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
