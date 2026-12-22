"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from "lucide-react";
import PageHeader from "../../../shared/PageHeader";
import { getAdminPayments } from "@/lib/api/adminAuth";
import { resolveAssetUrl } from "@/lib/api/client";
import { useToast } from "@/components/ui/ToastProvider";

const TABS = [
  { key: "pending", label: "To Verify" },
  { key: "verified", label: "Verified" },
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

function getStatusBadge(status) {
  const s = (status || "").toLowerCase();
  if (s === "verified" || s === "approved") {
    return { label: "Verified", cls: "bg-[#65cc70] text-white" };
  }
  if (s === "rejected") {
    return { label: "Rejected", cls: "bg-[#ef4444] text-white" };
  }
  return { label: "To Verify", cls: "bg-[#f5aa5c] text-white" };
}

export default function PaymentsPage() {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("pending");
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState("this_month");
  const [page, setPage] = useState(1);

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    toVerify: 0,
    verifiedThisMonth: 0,
    rejectedThisMonth: 0,
    collectedThisMonth: 0,
  });
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchPayments() {
      setIsLoading(true);
      try {
        const now = new Date();
        let fromDate;
        let toDate;
        if (dateRange === "this_month") {
          fromDate = new Date(now.getFullYear(), now.getMonth(), 1)
            .toISOString()
            .slice(0, 10);
          toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
            .toISOString()
            .slice(0, 10);
        }

        const res = await getAdminPayments({
          page,
          limit: 10,
          status: activeTab,
          search: search.trim() || undefined,
          ...(fromDate ? { fromDate, toDate } : {}),
        });

        if (cancelled) return;

        const data = res?.data || {};
        const list = Array.isArray(data)
          ? data
          : data.payments || data.items || [];
        setPayments(list);

        const s = data.summary || data.statusSummary || data.counts || {};
        setSummary({
          toVerify: s.pending ?? s.toVerify ?? (activeTab === "pending" ? list.length : 0),
          verifiedThisMonth: s.verifiedThisMonth ?? s.verified ?? 0,
          rejectedThisMonth: s.rejectedThisMonth ?? s.rejected ?? 0,
          collectedThisMonth: s.collectedThisMonth ?? s.totalCollected ?? 0,
        });

        const pagination = data.pagination || res?.pagination || {};
        const total = pagination.total ?? list.length;
        setTotalCount(total);
        setTotalPages(
          pagination.totalPages || Math.max(1, Math.ceil(total / 10))
        );
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load payments.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchPayments();
    return () => {
      cancelled = true;
    };
  }, [activeTab, search, dateRange, page, toast]);

  const metricCards = [
    {
      label: "To verify",
      value: summary.toVerify,
      color: "text-[#d97706]",
    },
    {
      label: "Verified this month",
      value: summary.verifiedThisMonth,
      color: "text-[#16a34a]",
    },
    {
      label: "Rejected this month",
      value: summary.rejectedThisMonth,
      color: "text-[#ef4444]",
    },
    {
      label: "Collected this month",
      value: `AUD $${Number(summary.collectedThisMonth || 0).toLocaleString()}`,
      color: "text-text-dark",
    },
  ];

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Payments"
          subtitle="Verify broker joining fee transfers against the Zannat bank account."
        />

        <button
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
      </div>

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
            const badgeCount =
              tab.key === "pending" ? summary.toVerify : undefined;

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
                {badgeCount !== undefined && badgeCount > 0 && (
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
              placeholder="Search broker or reference"
              className="w-full text-sm text-text-dark placeholder:text-text-primary outline-none"
            />
          </div>

          <div className="relative">
            <select
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value);
                setPage(1);
              }}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer w-full md:w-auto"
            >
              <option value="this_month">Date: This month</option>
              <option value="all">Date: All time</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#f8f9fa] text-text-primary text-xs font-semibold">
                <th className="px-5 py-4">Broker</th>
                <th className="px-3 py-4">Zannat ref</th>
                <th className="px-3 py-4">Bank ref</th>
                <th className="px-3 py-4">Amount</th>
                <th className="px-3 py-4">Transfer date</th>
                <th className="px-3 py-4">Proof</th>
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
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-sm text-text-primary"
                  >
                    No payments found.
                  </td>
                </tr>
              ) : (
                payments.map((row) => {
                  const id = row.id || row.paymentId;
                  const broker = row.broker || {};
                  const name = broker.fullName || row.brokerName || "Broker";
                  const company =
                    broker.businessProfile?.companyName ||
                    broker.companyName ||
                    row.companyName ||
                    "";
                  const zannatRef =
                    broker.brokerCode || row.zannatReference || "—";
                  const bankRef = row.referenceNumber || "—";
                  const amount = `${row.currency || "AUD"} $${row.amount ?? 400}`;
                  const transferDate = formatDate(row.transferDate);
                  const proofUrl = resolveAssetUrl(
                    row.receiptFilePath || row.receiptUrl
                  );
                  const badge = getStatusBadge(row.status);
                  const isPending =
                    (row.status || "").toLowerCase() === "pending";

                  return (
                    <tr
                      key={id}
                      className="border-t border-gray-100 hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#e4e5fc] text-primary font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(name)}
                          </div>
                          <div>
                            <p className="font-bold text-text-dark text-sm leading-tight">
                              {name}
                            </p>
                            {company && (
                              <p className="text-xs text-text-primary mt-0.5">
                                {company}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4 whitespace-nowrap text-sm font-semibold text-text-dark">
                        {zannatRef}
                      </td>

                      <td className="px-3 py-4 whitespace-nowrap text-sm text-text-dark">
                        {bankRef}
                      </td>

                      <td className="px-3 py-4 whitespace-nowrap text-sm font-semibold text-text-dark">
                        {amount}
                      </td>

                      <td className="px-3 py-4 whitespace-nowrap text-sm text-text-dark">
                        {transferDate}
                      </td>

                      <td className="px-3 py-4 whitespace-nowrap">
                        {proofUrl ? (
                          <a
                            href={proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-semibold text-primary hover:underline"
                          >
                            View
                          </a>
                        ) : (
                          <span className="text-xs text-text-primary">—</span>
                        )}
                      </td>

                      <td className="px-3 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-3.5 py-1 rounded-full text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-right">
                        <Link
                          href={`/dashboard/payments/${id}`}
                          className="text-sm font-semibold text-primary hover:underline"
                        >
                          {isPending ? "Verify" : "View"}
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer & Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <p className="text-xs text-text-primary">
            Showing {payments.length} of {totalCount} payments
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
