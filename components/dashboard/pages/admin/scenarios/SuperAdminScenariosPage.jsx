"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Search,
} from "lucide-react";
import {
  getAdminScenarios,
  getApprovedBrokers,
  getPublicLenders,
} from "@/lib/api/loanScenarios";
import { useToast } from "@/components/ui/ToastProvider";

const TABS = [
  { key: "all", label: "All" },
  { key: "unassigned", label: "Unassigned" },
  { key: "in_progress", label: "In Progress" },
  { key: "submitted_to_lender", label: "Submitted to Lender" },
  { key: "approved", label: "Approved" },
  { key: "settled", label: "Settled" },
  { key: "closed", label: "Closed" },
];

const STATUS_BADGE = {
  submitted: { label: "Submitted", cls: "bg-[#4f6bf5] text-white" },
  under_review: { label: "Under Review", cls: "bg-[#6366f1] text-white" },
  accepted: { label: "Accepted", cls: "bg-[#3b82f6] text-white" },
  in_progress: { label: "In Progress", cls: "bg-[#818cf8] text-white" },
  submitted_to_lender: {
    label: "Submitted to Lender",
    cls: "bg-[#111827] text-white",
  },
  conditional: { label: "Conditional", cls: "bg-[#f59e0b] text-white" },
  approved: { label: "Approved", cls: "bg-[#22c55e] text-white" },
  settled: { label: "Settled", cls: "bg-[#4ade80] text-white" },
  completed: { label: "Completed", cls: "bg-[#16a34a] text-white" },
  rejected: { label: "Rejected", cls: "bg-[#ef4444] text-white" },
  declined: { label: "Declined", cls: "bg-[#ef4444] text-white" },
  cancelled: { label: "Cancelled", cls: "bg-[#6b7280] text-white" },
  draft: { label: "Draft", cls: "bg-gray-200 text-gray-700" },
};

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const now = new Date();
  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

function formatUpdated(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days`;
  return `${Math.floor(days / 7)} week`;
}

export default function SuperAdminScenariosPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [brokerFilter, setBrokerFilter] = useState("");
  const [lenderFilter, setLenderFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [page, setPage] = useState(1);

  const [scenarios, setScenarios] = useState([]);
  const [summary, setSummary] = useState({});
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);

  const [brokers, setBrokers] = useState([]);
  const [lenders, setLenders] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [bRes, lRes] = await Promise.allSettled([
          getApprovedBrokers(),
          getPublicLenders(),
        ]);
        if (cancelled) return;
        if (bRes.status === "fulfilled") {
          const list = Array.isArray(bRes.value?.data)
            ? bRes.value.data
            : bRes.value?.data?.brokers || bRes.value?.data?.items || [];
          setBrokers(list);
        }
        if (lRes.status === "fulfilled") {
          const list = Array.isArray(lRes.value?.data)
            ? lRes.value.data
            : lRes.value?.data?.lenders || lRes.value?.data?.items || [];
          setLenders(list);
        }
      } catch {
        // ignore dropdown errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchScenarios = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        limit: 10,
      };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      else if (activeTab !== "all" && activeTab !== "unassigned" && activeTab !== "closed") {
        params.status = activeTab;
      }
      if (activeTab === "unassigned") params.unassigned = true;
      if (activeTab === "closed") params.closed = true;
      if (brokerFilter) params.brokerId = brokerFilter;
      if (lenderFilter) params.lenderId = lenderFilter;
      if (sourceFilter) params.source = sourceFilter;

      const res = await getAdminScenarios(params);
      const list = Array.isArray(res?.data)
        ? res.data
        : res?.data?.scenarios || res?.data?.items || [];
      setScenarios(list);
      setSummary(res?.summary || res?.counts || {});
      setMeta({
        total: res?.meta?.total ?? list.length,
        page: res?.meta?.page ?? page,
        limit: res?.meta?.limit ?? 10,
        totalPages: res?.meta?.totalPages ?? 1,
      });
    } catch (err) {
      toast.error(err?.message || "Failed to load scenarios.");
      setScenarios([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, activeTab, brokerFilter, lenderFilter, sourceFilter, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchScenarios();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchScenarios]);

  const tabCounts = useMemo(
    () => ({
      all: summary.all ?? summary.total ?? meta.total ?? 0,
      unassigned: summary.unassigned ?? 0,
      in_progress: summary.in_progress ?? summary.inProgress ?? 0,
      submitted_to_lender:
        summary.submitted_to_lender ?? summary.submittedToLender ?? 0,
      approved: summary.approved ?? 0,
      settled: summary.settled ?? 0,
      closed: summary.closed ?? 0,
    }),
    [summary, meta.total]
  );

  const handleExport = () => {
    if (!scenarios.length) {
      toast.error("No scenarios to export.");
      return;
    }
    const headers = ["Scenario", "Customer", "Source", "Broker", "Lender", "Status", "Updated"];
    const rows = scenarios.map((s) => [
      s.scenarioSerialNumber || `SCN ${s.id}`,
      s.customer?.fullName || "—",
      s.source || "Manual",
      s.broker?.fullName || "Unassigned",
      s.lender?.name || "—",
      s.status || "—",
      s.updatedAt || "",
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "scenarios.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Scenarios</h1>
          <p className="text-sm text-text-primary mt-1">
            Every scenario on the platform, whichever broker owns it.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 space-y-5">
        {/* Tabs */}
        <div className="flex items-center gap-2 flex-wrap border-b border-gray-100 pb-4">
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setActiveTab(t.key);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#4f6bf5] text-white"
                    : "bg-[#f8f9fa] text-text-primary hover:bg-gray-100"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-text-dark border border-gray-200"
                  }`}
                >
                  {tabCounts[t.key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-[#f8f9fa] border border-gray-200 rounded-xl px-3.5 py-2.5 flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-text-primary shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search SCN ID, customer or broker"
              className="w-full bg-transparent text-sm text-text-dark placeholder:text-text-primary outline-none"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none bg-[#f8f9fa] border border-gray-200 rounded-xl pl-3.5 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer"
            >
              <option value="">Status: All</option>
              {Object.entries(STATUS_BADGE).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-primary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={brokerFilter}
              onChange={(e) => {
                setBrokerFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none bg-[#f8f9fa] border border-gray-200 rounded-xl pl-3.5 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer"
            >
              <option value="">Broker: All</option>
              {brokers.map((b) => (
                <option key={b.publicId || b.id} value={b.publicId || b.id}>
                  {b.fullName}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-primary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={lenderFilter}
              onChange={(e) => {
                setLenderFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none bg-[#f8f9fa] border border-gray-200 rounded-xl pl-3.5 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer"
            >
              <option value="">Lender: All</option>
              {lenders.map((l) => (
                <option key={l.publicId || l.id} value={l.publicId || l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-primary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none bg-[#f8f9fa] border border-gray-200 rounded-xl pl-3.5 pr-9 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer"
            >
              <option value="">Source: All</option>
              <option value="website">Website</option>
              <option value="manual">Manual</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-primary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-semibold text-text-primary">
                <th className="py-3 px-3">Scenario</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Broker</th>
                <th className="py-3 px-3">Lender</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Updated</th>
                <th className="py-3 px-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-text-primary">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading scenarios...
                    </span>
                  </td>
                </tr>
              ) : scenarios.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-text-primary">
                    No scenarios found.
                  </td>
                </tr>
              ) : (
                scenarios.map((scn) => {
                  const sid = scn.publicId || scn.id;
                  const code = scn.scenarioSerialNumber || `SCN ${scn.id}`;
                  const badge = STATUS_BADGE[scn.status] || {
                    label: scn.status || "Submitted",
                    cls: "bg-gray-200 text-gray-700",
                  };
                  const isWebsite =
                    String(scn.source || "").toLowerCase() === "website";
                  const isUnassigned = !scn.broker;

                  return (
                    <tr
                      key={sid}
                      className="hover:bg-[#f8faff]/60 transition-colors"
                    >
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-text-dark">{code}</div>
                        <div className="text-xs text-text-primary">
                          {formatDate(scn.createdAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-medium text-text-dark">
                        {scn.customer?.fullName || "—"}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            isWebsite
                              ? "bg-[#eef2ff] text-[#4f6bf5]"
                              : "bg-[#f3e8ff] text-[#7c3aed]"
                          }`}
                        >
                          {isWebsite ? "Website" : "Manual"}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        {isUnassigned ? (
                          <span className="font-semibold text-red-500">
                            Unassigned
                          </span>
                        ) : (
                          <span className="text-text-dark font-medium">
                            {scn.broker?.fullName}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 font-medium text-text-dark">
                        {scn.lender?.name || "—"}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-text-primary">
                        {formatUpdated(scn.updatedAt)}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          href={`/dashboard/scenarios/${sid}`}
                          className="text-primary font-semibold text-xs hover:underline"
                        >
                          {isUnassigned ? "Assign" : "View"}
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-text-primary">
          <span>
            Showing {scenarios.length} of {meta.total} scenarios
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => i + 1).map(
              (pNum) => (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold cursor-pointer ${
                    page === pNum
                      ? "bg-[#4f6bf5] text-white"
                      : "border border-gray-200 text-text-dark hover:bg-gray-50"
                  }`}
                >
                  {pNum}
                </button>
              )
            )}
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
