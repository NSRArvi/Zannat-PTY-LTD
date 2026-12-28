"use client";

import { useEffect, useState } from "react";
import ScenariosFilters from "./ScenariosFilters";
import ScenariosTable from "./ScenariosTable";
import Pagination from "../../../shared/Pagination";
import { getBrokerScenarios, getScenarioDrafts } from "@/lib/api/loanScenarios";
import { useToast } from "@/components/ui/ToastProvider";

export default function MyScenarios() {
  const { toast } = useToast();
  const [scenarios, setScenarios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [scenariosRes, draftsRes] = await Promise.allSettled([
          getBrokerScenarios({ page: 1, limit: 20 }),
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
              ).map((d) => ({ ...d, isDraft: true, status: "Draft" }))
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
      <ScenariosFilters />

      {/* Table */}
      <ScenariosTable scenarios={scenarios} isLoading={isLoading} />

      {/* Pagination */}
      <Pagination
        text={`Showing ${scenarios.length} of ${scenarios.length} scenarios`}
      />
    </div>
  );
}
