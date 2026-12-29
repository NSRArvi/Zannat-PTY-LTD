"use client";

import { useEffect, useMemo, useState } from "react";
import ScenariosFilters from "./ScenariosFilters";
import ScenariosTable from "./ScenariosTable";
import Pagination from "../../../shared/Pagination";
import { getBrokerScenarios, getScenarioDrafts } from "@/lib/api/loanScenarios";
import { useToast } from "@/components/ui/ToastProvider";

function getRowAmount(row) {
  const raw =
    row.loanAmount ??
    row.personalDetails?.loanAmount ??
    row.data?.personalDetails?.loanAmount ??
    0;
  const n = Number(raw);
  return Number.isNaN(n) ? 0 : n;
}

function getRowStatusKey(row) {
  if (row.isDraft) return "draft";
  return String(row.status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function getRowLoanType(row) {
  return row.loanCategory?.name || row.loanType || "Home Loan";
}

function getRowLender(row) {
  return row.lender?.name || row.lenderName || "";
}

export default function MyScenarios() {
  const { toast } = useToast();
  const [scenarios, setScenarios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loanType, setLoanType] = useState("All Loan Types");
  const [lender, setLender] = useState("All Lenders");
  const [sortBy, setSortBy] = useState("Recently Updated");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [scenariosRes, draftsRes] = await Promise.allSettled([
          getBrokerScenarios({ page: 1, limit: 100 }),
          getScenarioDrafts(),
        ]);

        if (cancelled) return;

        const submittedList =
          scenariosRes.status === "fulfilled"
            ? Array.isArray(scenariosRes.value?.data)
              ? scenariosRes.value.data
              : scenariosRes.value?.data?.scenarios ||
                scenariosRes.value?.data?.items ||
                []
            : [];

        const draftsList =
          draftsRes.status === "fulfilled"
            ? (Array.isArray(draftsRes.value?.data)
                ? draftsRes.value.data
                : draftsRes.value?.data?.drafts ||
                  draftsRes.value?.data?.items ||
                  []
              ).map((d) => ({ ...d, isDraft: true, status: "draft" }))
            : [];

        setScenarios([...draftsList, ...submittedList]);
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load scenarios.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [toast]);

  const loanTypeOptions = useMemo(() => {
    const set = new Set(["Home Loan", "Auto Loan", "Personal Loan"]);
    scenarios.forEach((row) => {
      const name = row.loanCategory?.name;
      if (name) set.add(name);
    });
    return ["All Loan Types", ...Array.from(set)];
  }, [scenarios]);

  const lenderOptions = useMemo(() => {
    const set = new Set(["ANZ", "NAB", "Westpac"]);
    scenarios.forEach((row) => {
      const name = getRowLender(row);
      if (name) set.add(name);
    });
    return ["All Lenders", ...Array.from(set)];
  }, [scenarios]);

  const filteredScenarios = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = scenarios.filter((row) => {
      if (status && getRowStatusKey(row) !== status) {
        return false;
      }
      if (loanType !== "All Loan Types" && getRowLoanType(row) !== loanType) {
        return false;
      }
      if (lender !== "All Lenders" && getRowLender(row) !== lender) {
        return false;
      }
      if (q) {
        const serial = String(
          row.scenarioSerialNumber ||
            row.scenarioCode ||
            row.code ||
            (row.isDraft ? `DRAFT-${row.id}` : `SCN-${row.id}`)
        ).toLowerCase();
        const name = String(
          row.customer?.fullName ||
            row.personalDetails?.fullName ||
            row.data?.customer?.fullName ||
            row.customerName ||
            ""
        ).toLowerCase();
        const email = String(
          row.customer?.email ||
            row.personalDetails?.email ||
            row.data?.customer?.email ||
            row.email ||
            ""
        ).toLowerCase();
        if (!serial.includes(q) && !name.includes(q) && !email.includes(q)) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "Amount: High to Low") {
        return getRowAmount(b) - getRowAmount(a);
      }
      if (sortBy === "Amount: Low to High") {
        return getRowAmount(a) - getRowAmount(b);
      }
      const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      if (sortBy === "Oldest First") {
        return timeA - timeB;
      }
      return timeB - timeA;
    });
  }, [scenarios, search, status, loanType, lender, sortBy]);

  const handleClearFilters = () => {
    setSearch("");
    setStatus("");
    setLoanType("All Loan Types");
    setLender("All Lenders");
    setSortBy("Recently Updated");
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6 shadow-xs">
      {/* Section Header */}
      <div>
        <h3 className="text-xl font-bold text-text-dark">My Scenarios</h3>
        <p className="text-sm text-text-primary mt-0.5">
          Scenarios assigned to you, created by you, or saved as drafts.
        </p>
      </div>

      {/* Filters */}
      <ScenariosFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        loanType={loanType}
        onLoanTypeChange={setLoanType}
        lender={lender}
        onLenderChange={setLender}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        loanTypeOptions={loanTypeOptions}
        lenderOptions={lenderOptions}
        onClear={handleClearFilters}
      />

      {/* Table */}
      <ScenariosTable scenarios={filteredScenarios} isLoading={isLoading} />

      {/* Pagination */}
      <Pagination
        text={`Showing ${filteredScenarios.length} of ${scenarios.length} scenarios`}
      />
    </div>
  );
}
