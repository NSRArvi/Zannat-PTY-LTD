"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  UserCheck,
} from "lucide-react";
import PageHeader from "../../../shared/PageHeader";
import { getAdminBrokerApplications } from "@/lib/api/adminAuth";
import { useToast } from "@/components/ui/ToastProvider";

const TABS = [
  { key: "under_review", label: "Pending" },
  { key: "action_required", label: "Changes Requested" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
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

function formatRelativeDate(dateStr) {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  const diffDays = Math.floor((Date.now() - date.getTime()) / 86400000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getPaymentBadge(paymentStatus) {
  const s = (paymentStatus || "").toLowerCase();
  if (s === "verified" || s === "approved" || s === "paid") {
    return { label: "Verified", cls: "bg-[#dcfce7] text-[#16a34a]" };
  }
  if (s === "submitted" || s === "proof_submitted" || s === "pending") {
    return { label: "Proof submitted", cls: "bg-[#fef3c7] text-[#d97706]" };
  }
  return { label: "Not paid", cls: "bg-gray-100 text-text-primary" };
}

function getStatusBadge(onboardingStatus, paymentStatus) {
  const s = (onboardingStatus || "").toLowerCase();
  const p = (paymentStatus || "").toLowerCase();
  if (s === "approved") {
    return { label: "Approved", cls: "bg-[#22c55e] text-white" };
  }
  if (s === "rejected") {
    return { label: "Rejected", cls: "bg-[#ef4444] text-white" };
  }
  if (s === "action_required") {
    return { label: "Changes Requested", cls: "bg-[#f5aa5c] text-white" };
  }
  if (p === "verified" || p === "approved") {
    return { label: "Ready to Approve", cls: "bg-[#4f6bf5] text-white" };
  }
  if (p === "submitted" || p === "pending") {
    return { label: "Pending Payment", cls: "bg-[#f5aa5c] text-white" };
  }
  return { label: "In Review", cls: "bg-[#818cf8] text-white" };
}

export default function BrokerReviewsPage() {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("under_review");
  const [search, setSearch] = useState("");
  const [submittedFilter, setSubmittedFilter] = useState("any");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [applications, setApplications] = useState([]);
  const [counts, setCounts] = useState({
    pendingReview: 0,
    awaitingPayment: 0,
    changesRequested: 0,
    approvedThisMonth: 0,
    under_review: 0,
    action_required: 0,
    approved: 0,
    rejected: 0,
  });
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  useEffect(() => {
    let cancelled = false;

    async function fetchApplications() {
      setIsLoading(true);
      try {
        const res = await getAdminBrokerApplications({
          page,
          limit: 10,
          onboardingStatus: activeTab,
          search: search.trim() || undefined,
        });

        if (cancelled) return;

        const data = res?.data || {};
        const list = Array.isArray(data)
          ? data
          : data.applications || data.items || data.brokers || [];
        setApplications(list);

        const c = data.counts || data.statusCounts || {};
        setCounts({
          pendingReview: c.under_review ?? c.pending ?? list.length,
          awaitingPayment: c.awaiting_payment ?? c.in_progress ?? 0,
          changesRequested: c.action_required ?? 0,
          approvedThisMonth: c.approved ?? 0,
          under_review: c.under_review ?? 0,
          action_required: c.action_required ?? 0,
          approved: c.approved ?? 0,
          rejected: c.rejected ?? 0,
        });

        const pagination = data.pagination || res?.pagination || {};
        setTotalPages(
          pagination.totalPages ||
            Math.max(1, Math.ceil((pagination.total || list.length) / 10))
        );
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load broker applications.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchApplications();
    return () => {
      cancelled = true;
    };
  }, [activeTab, search, page, toast]);

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredRows = applications.filter((row) => {
    if (paymentFilter === "all") return true;
    const p = (
      row.paymentStatus ||
      row.latestPayment?.status ||
      "not_paid"
    ).toLowerCase();
    return p === paymentFilter;
  });

  const metricCards = [
    {
      label: "Pending review",
      value: counts.pendingReview,
      color: "text-[#4f6bf5]",
    },
    {
      label: "Awaiting payment",
      value: counts.awaitingPayment,
      color: "text-[#d97706]",
    },
    {
      label: "Changes requested",
      value: counts.changesRequested,
      color: "text-[#4f6bf5]",
    },
    {
      label: "Approved this month",
      value: counts.approvedThisMonth,
      color: "text-[#16a34a]",
    },
  ];

  return (
    <section className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Broker Reviews"
        subtitle="Review new broker registrations before they can access the Broker Portal."
      />

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs"
          >
            <p className="text-xs sm:text-sm font-medium text-text-primary">
              {card.label}
            </p>
            <p className={`text-3xl font-bold mt-2 ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-6 space-y-5 shadow-2xs">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-6 border-b border-gray-100 pb-3">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const badgeCount = counts[tab.key];

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setPage(1);
                }}
                className={`relative pb-3 -mb-3.5 text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? "text-primary border-b-2 border-primary"
                    : "text-text-primary hover:text-text-dark"
                }`}
              >
                <span>{tab.label}</span>
                {badgeCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      isActive
                        ? "bg-primary text-white"
                        : "bg-gray-100 text-text-primary"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-md bg-white border border-gray-200 rounded-xl px-4 py-2.5">
            <Search className="w-4 h-4 text-text-primary shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search broker name, email or ABN"
              className="w-full text-sm text-text-dark placeholder:text-text-primary outline-none"
            />
          </div>

          <div className="relative">
            <select
              value={submittedFilter}
              onChange={(e) => setSubmittedFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer w-full md:w-auto"
            >
              <option value="any">Submitted: Any time</option>
              <option value="today">Submitted: Today</option>
              <option value="week">Submitted: Last 7 days</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer w-full md:w-auto"
            >
              <option value="all">Payment: All</option>
              <option value="verified">Payment: Verified</option>
              <option value="submitted">Payment: Proof submitted</option>
              <option value="not_paid">Payment: Not paid</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Table or Empty State */}
        {!isLoading && filteredRows.length === 0 ? (
          <div className="py-16 px-4 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#eef2ff] flex items-center justify-center text-primary">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-text-dark">
              {activeTab === "under_review"
                ? "No pending broker applications"
                : "No broker applications found"}
            </h3>
            <p className="text-xs sm:text-sm text-text-primary max-w-md">
              New registrations will appear here as soon as a broker submits
              onboarding. You&apos;ll also get a notification.
            </p>
            {activeTab !== "approved" && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab("approved");
                  setPage(1);
                }}
                className="mt-2 px-5 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer"
              >
                View Approved Brokers
              </button>
            )}
          </div>
        ) : (
        <div className="rounded-2xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#f8f9fa] text-text-primary text-xs font-semibold">
                <th className="w-12 px-5 py-4" />
                <th className="px-3 py-4">Broker</th>
                <th className="px-3 py-4">Business</th>
                <th className="px-3 py-4">Submitted</th>
                <th className="px-3 py-4">Documents</th>
                <th className="px-3 py-4">Payment</th>
                <th className="px-3 py-4">Status</th>
                <th className="px-5 py-4 text-right" />
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-sm text-text-primary"
                  >
                    Loading broker applications...
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const id = row.id || row.brokerId;
                  const name = row.fullName || row.broker?.fullName || "Broker";
                  const email = row.email || row.broker?.email || "";
                  const company =
                    row.companyName ||
                    row.businessProfile?.companyName ||
                    row.business?.companyName ||
                    row.profile?.companyName ||
                    "—";
                  const abn =
                    row.abn ||
                    row.businessProfile?.abn ||
                    row.business?.abn ||
                    row.profile?.abn ||
                    "";
                  const submitted = formatRelativeDate(
                    row.onboardingSubmittedAt ||
                      row.submittedAt ||
                      row.updatedAt ||
                      row.createdAt
                  );
                  const docsUploaded =
                    row.documentsUploaded ??
                    row.documentsCount ??
                    (Array.isArray(row.documents) ? row.documents.length : 0);
                  const docsTotal = row.documentsTotal ?? 4;
                  const latestPayment =
                    row.latestPayment ||
                    (Array.isArray(row.joiningFeePayments) &&
                    row.joiningFeePayments.length > 0
                      ? row.joiningFeePayments[row.joiningFeePayments.length - 1]
                      : null);
                  const paymentStatus =
                    row.paymentStatus || latestPayment?.status || "not_paid";
                  const paymentBadge = getPaymentBadge(paymentStatus);
                  const statusBadge = getStatusBadge(
                    row.onboardingStatus,
                    paymentStatus
                  );

                  return (
                    <tr
                      key={id}
                      className="border-t border-gray-100 hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(id)}
                          onChange={() => toggleRow(id)}
                          className="w-4 h-4 rounded accent-[#4f6bf5] cursor-pointer"
                        />
                      </td>

                      {/* Broker */}
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#e4e5fc] text-primary font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(name)}
                          </div>
                          <div>
                            <p className="font-bold text-text-dark text-sm leading-tight">
                              {name}
                            </p>
                            <p className="text-xs text-text-primary mt-0.5">
                              {email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Business */}
                      <td className="px-3 py-4 whitespace-nowrap">
                        <p className="font-semibold text-text-dark text-sm leading-tight">
                          {company}
                        </p>
                        {abn && (
                          <p className="text-xs text-text-primary mt-0.5">
                            ABN {abn}
                          </p>
                        )}
                      </td>

                      {/* Submitted */}
                      <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-text-dark">
                        {submitted}
                      </td>

                      {/* Documents */}
                      <td className="px-3 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            docsUploaded >= docsTotal
                              ? "bg-[#dcfce7] text-[#16a34a]"
                              : "bg-[#fef3c7] text-[#d97706]"
                          }`}
                        >
                          {docsUploaded} of {docsTotal}
                        </span>
                      </td>

                      {/* Payment */}
                      <td className="px-3 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${paymentBadge.cls}`}
                        >
                          {paymentBadge.label}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-3 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-3.5 py-1 rounded-full text-xs font-semibold ${statusBadge.cls}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-5 py-4 whitespace-nowrap text-right">
                        <Link
                          href={`/dashboard/broker-reviews/${id}`}
                          className="text-sm font-semibold text-primary hover:underline"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        )}

        {/* Footer & Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <p className="text-xs text-text-primary">
            Oldest first · Brokers can&apos;t access the portal until approved
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-text-primary hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(
              (p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg border text-xs font-semibold cursor-pointer ${
                    page === p
                      ? "bg-[#4f6bf5] border-[#4f6bf5] text-white"
                      : "border-gray-200 text-text-dark hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-text-primary hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
