"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Globe,
  Lock,
  MoreHorizontal,
  PauseCircle,
  Search,
} from "lucide-react";
import PageHeader from "../../../shared/PageHeader";
import { getAdminAllBrokers } from "@/lib/api/adminAuth";
import { useToast } from "@/components/ui/ToastProvider";

const TABS = [
  { key: "all", label: "All" },
  { key: "approved", label: "Approved" },
  { key: "suspended", label: "Suspended" },
  { key: "locked", label: "Locked" },
  { key: "rejected", label: "Rejected" },
];

const AU_STATES = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"];

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatJoined(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-AU", {
    month: "short",
    year: "numeric",
  });
}

function getStatusBadge(broker) {
  const status = (broker.status || "").toLowerCase();
  const onboardingStatus = (broker.onboardingStatus || "").toLowerCase();

  if (status === "suspended") {
    return { label: "Suspended", cls: "bg-[#8b8cf8] text-white" };
  }
  if (status === "locked") {
    return { label: "Locked", cls: "bg-[#1e293b] text-white" };
  }
  if (onboardingStatus === "rejected") {
    return { label: "Rejected", cls: "bg-[#ef4444] text-white" };
  }
  if (status === "active" || onboardingStatus === "approved") {
    return { label: "Approved", cls: "bg-[#65cc70] text-white" };
  }
  if (onboardingStatus === "under_review") {
    return { label: "In Review", cls: "bg-[#4f6bf5] text-white" };
  }
  return { label: broker.status || "Inactive", cls: "bg-gray-200 text-text-dark" };
}

function getComplianceColor(pct) {
  if (pct >= 85) return "bg-[#65cc70]";
  if (pct >= 60) return "bg-[#f5aa5c]";
  return "bg-[#ef4444]";
}

export default function BrokersPage() {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [complianceFilter, setComplianceFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [brokers, setBrokers] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    approved: 0,
    suspended: 0,
    locked: 0,
    rejected: 0,
  });
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchBrokers() {
      setIsLoading(true);
      try {
        const params = {
          page,
          limit: 10,
          search: search.trim() || undefined,
        };

        if (activeTab === "approved") {
          params.onboardingStatus = "approved";
        } else if (activeTab === "suspended") {
          params.status = "suspended";
        } else if (activeTab === "locked") {
          params.status = "inactive";
        } else if (activeTab === "rejected") {
          params.onboardingStatus = "rejected";
        }

        const res = await getAdminAllBrokers(params);
        if (cancelled) return;

        const data = res?.data || {};
        const list = Array.isArray(data)
          ? data
          : data.brokers || data.items || [];
        setBrokers(list);

        const s = data.summary || data.counts || data.statusCounts || {};
        setCounts({
          all: s.total ?? s.all ?? list.length,
          approved: s.approved ?? s.active ?? 0,
          suspended: s.suspended ?? 0,
          locked: s.locked ?? s.inactive ?? 0,
          rejected: s.rejected ?? 0,
        });

        const pagination = data.pagination || res?.pagination || {};
        const total = pagination.total ?? list.length;
        setTotalCount(total);
        setTotalPages(
          pagination.totalPages || Math.max(1, Math.ceil(total / 10))
        );
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load brokers.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchBrokers();
    return () => {
      cancelled = true;
    };
  }, [activeTab, search, page, toast]);

  const filteredBrokers = brokers.filter((b) => {
    const state = (
      b.businessProfile?.state ||
      b.state ||
      ""
    ).toUpperCase();
    if (stateFilter !== "all" && state !== stateFilter) return false;

    const pct = Number(b.complianceScore ?? b.compliancePercentage ?? 100);
    if (complianceFilter === "high" && pct < 85) return false;
    if (complianceFilter === "medium" && (pct < 60 || pct >= 85)) return false;
    if (complianceFilter === "low" && pct >= 60) return false;

    return true;
  });

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Brokers"
          subtitle="Every broker on Zannat. Pending registrations are in Broker Reviews."
        />

        <button
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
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
                {badgeCount !== undefined && (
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
              placeholder="Search name, email, ABN or licence"
              className="w-full text-sm text-text-dark placeholder:text-text-primary outline-none"
            />
          </div>

          <div className="relative">
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer w-full md:w-auto"
            >
              <option value="all">State: All</option>
              {AU_STATES.map((st) => (
                <option key={st} value={st}>
                  State: {st}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={complianceFilter}
              onChange={(e) => setComplianceFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer w-full md:w-auto"
            >
              <option value="all">Compliance: All</option>
              <option value="high">Compliance: 85%+</option>
              <option value="medium">Compliance: 60–84%</option>
              <option value="low">Compliance: Under 60%</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr className="bg-[#f8f9fa] text-text-primary text-xs font-semibold">
                <th className="px-5 py-4">Broker</th>
                <th className="px-3 py-4">Business</th>
                <th className="px-3 py-4">Status</th>
                <th className="px-3 py-4 text-center">Scenarios</th>
                <th className="px-3 py-4 text-center">Applications</th>
                <th className="px-3 py-4">Compliance</th>
                <th className="px-3 py-4">Joined</th>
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
                    Loading brokers...
                  </td>
                </tr>
              ) : filteredBrokers.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-sm text-text-primary"
                  >
                    No brokers found.
                  </td>
                </tr>
              ) : (
                filteredBrokers.map((row) => {
                  const id = row.id || row.brokerId;
                  const name = row.fullName || "Broker";
                  const email = row.email || "";
                  const company =
                    row.businessProfile?.companyName || row.companyName || "—";
                  const location = [
                    row.businessProfile?.suburb || row.suburb,
                    row.businessProfile?.state || row.state,
                  ]
                    .filter(Boolean)
                    .join(", ");
                  const badge = getStatusBadge(row);
                  const scenariosCount =
                    row.scenariosCount ?? row._count?.scenarios ?? 0;
                  const applicationsCount =
                    row.applicationsCount ?? row._count?.applications ?? 0;
                  const compliancePct = Number(
                    row.complianceScore ?? row.compliancePercentage ?? 100
                  );
                  const joined = formatJoined(row.approvedAt || row.createdAt);

                  return (
                    <tr
                      key={id}
                      className="border-t border-gray-100 hover:bg-gray-50/50 transition-colors"
                    >
                      {/* Broker */}
                      <td className="px-5 py-4 whitespace-nowrap">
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
                        {location && (
                          <p className="text-xs text-text-primary mt-0.5">
                            {location}
                          </p>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-3 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-3.5 py-1 rounded-full text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      {/* Scenarios */}
                      <td className="px-3 py-4 whitespace-nowrap text-center text-sm font-semibold text-text-dark">
                        {scenariosCount}
                      </td>

                      {/* Applications */}
                      <td className="px-3 py-4 whitespace-nowrap text-center text-sm font-semibold text-text-dark">
                        {applicationsCount}
                      </td>

                      {/* Compliance */}
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${getComplianceColor(
                                compliancePct
                              )}`}
                              style={{ width: `${Math.min(100, compliancePct)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-text-primary">
                            {compliancePct}%
                          </span>
                        </div>
                      </td>

                      {/* Joined */}
                      <td className="px-3 py-4 whitespace-nowrap text-sm text-text-dark font-medium">
                        {joined}
                      </td>

                      {/* Actions Menu */}
                      <td className="px-5 py-4 whitespace-nowrap text-right relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId(openMenuId === id ? null : id)
                          }
                          className="p-1.5 text-text-primary hover:text-text-dark rounded-lg hover:bg-gray-100 cursor-pointer"
                          aria-label="Broker actions"
                        >
                          <MoreHorizontal className="w-5 h-5" />
                        </button>

                        {openMenuId === id && (
                          <div className="absolute right-5 top-12 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-30 text-left">
                            <Link
                              href={`/dashboard/broker-reviews/${id}`}
                              onClick={() => setOpenMenuId(null)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-primary hover:bg-[#f8faff]"
                            >
                              <Eye className="w-4 h-4" />
                              <span>View Profile</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => setOpenMenuId(null)}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-text-dark hover:bg-gray-50 cursor-pointer"
                            >
                              <Globe className="w-4 h-4 text-text-primary" />
                              <span>Edit Public Profile</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setOpenMenuId(null)}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#dc2626] hover:bg-red-50 cursor-pointer"
                            >
                              <PauseCircle className="w-4 h-4" />
                              <span>Suspend</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setOpenMenuId(null)}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#dc2626] hover:bg-red-50 cursor-pointer"
                            >
                              <Lock className="w-4 h-4" />
                              <span>Lock Sign-in</span>
                            </button>
                          </div>
                        )}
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
            Showing {filteredBrokers.length} of {totalCount} brokers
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
