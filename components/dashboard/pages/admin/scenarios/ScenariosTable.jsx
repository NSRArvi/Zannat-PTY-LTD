"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit3, MoreHorizontal } from "lucide-react";

const statusStyles = {
  "In Progress": "bg-[#8b8cf8] text-white",
  Submitted: "bg-[#4a6cf7] text-white",
  Conditional: "bg-[#f5aa5c] text-white",
  Approved: "bg-[#65cc70] text-white",
  Rejected: "bg-[#f04658] text-white",
  Draft: "bg-gray-200 text-text-primary",
};

function normalizeStatus(raw = "") {
  const s = raw.toLowerCase();
  if (s === "draft") return "Draft";
  if (s === "submitted") return "Submitted";
  if (s === "conditional") return "Conditional";
  if (s === "approved") return "Approved";
  if (s === "rejected" || s === "cancelled") return "Rejected";
  return "In Progress";
}

function getLenderBadge(name = "") {
  const upper = name.toUpperCase();
  if (upper.includes("ANZ")) {
    return { bg: "bg-[#004165]", initials: "ANZ", text: "text-white" };
  }
  if (upper.includes("NAB")) {
    return { bg: "bg-black", initials: "N", text: "text-white" };
  }
  if (upper.includes("WESTPAC")) {
    return {
      bg: "bg-white border border-gray-200",
      initials: "W",
      text: "text-[#da1710]",
    };
  }
  return {
    bg: "bg-[#4f6bf5]",
    initials: name.slice(0, 2).toUpperCase() || "LN",
    text: "text-white",
  };
}

function formatUpdated(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleString("en-AU", {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ScenariosTable({ scenarios = [], isLoading = false }) {
  const [checked, setChecked] = useState(() => new Set());

  const toggleRow = (index) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const allChecked =
    scenarios.length > 0 && checked.size === scenarios.length;
  const toggleAll = () =>
    setChecked(allChecked ? new Set() : new Set(scenarios.map((_, i) => i)));

  return (
    <div className="rounded-2xl border border-gray-100 overflow-x-auto bg-white">
      <table className="w-full text-left border-collapse min-w-[860px]">
        <thead>
          <tr className="bg-[#f8f9fa] text-text-primary text-sm font-medium">
            <th className="w-12 px-6 py-5">
              <input
                type="checkbox"
                checked={allChecked}
                onChange={toggleAll}
                className="w-5 h-5 rounded accent-text-dark cursor-pointer"
              />
            </th>
            <th className="px-2 py-5">Scenario Id</th>
            <th className="px-2 py-5">Customer</th>
            <th className="px-2 py-5">Loan Type</th>
            <th className="px-2 py-5">Amount</th>
            <th className="px-2 py-5">Lender</th>
            <th className="px-2 py-5">Status</th>
            <th className="px-2 py-5">Last Update</th>
            <th className="px-4 py-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td
                colSpan={9}
                className="px-6 py-12 text-center text-sm text-text-primary"
              >
                Loading scenarios...
              </td>
            </tr>
          ) : scenarios.length === 0 ? (
            <tr>
              <td
                colSpan={9}
                className="px-6 py-12 text-center text-sm text-text-primary"
              >
                No scenarios found.
              </td>
            </tr>
          ) : (
            scenarios.map((row, index) => {
              const isDraft = row.isDraft || row.status === "Draft";
              const scenarioId =
                row.scenarioCode ||
                row.code ||
                (isDraft ? `DRAFT-${row.id}` : `SCN ${row.id}`);
              const customerName =
                row.customer?.fullName ||
                row.personalDetails?.fullName ||
                row.customerName ||
                "Unnamed Client";
              const customerEmail =
                row.customer?.email ||
                row.personalDetails?.email ||
                row.email ||
                "";
              const loanType =
                row.loanCategory?.name ||
                row.personalDetails?.loanType ||
                row.loanType ||
                "Home Loan";
              const rawAmount =
                row.loanAmount || row.personalDetails?.loanAmount || 0;
              const amount = rawAmount
                ? `$${Number(rawAmount).toLocaleString()}`
                : "—";
              const lenderName = row.lender?.name || row.lenderName || "—";
              const lenderBadge = getLenderBadge(lenderName);
              const statusLabel = isDraft
                ? "Draft"
                : normalizeStatus(row.status);
              const updated = formatUpdated(row.updatedAt || row.createdAt);

              return (
                <tr key={`${isDraft ? "draft" : "scn"}-${row.id || index}`} className="border-t border-gray-100">
                  <td className="px-6 py-5">
                    <input
                      type="checkbox"
                      checked={checked.has(index)}
                      onChange={() => toggleRow(index)}
                      className="w-5 h-5 rounded accent-text-dark cursor-pointer"
                    />
                  </td>
                  <td className="px-2 py-5 font-bold text-text-dark whitespace-nowrap">
                    {scenarioId}
                  </td>
                  <td className="px-2 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 shrink-0 rounded-full bg-[#e4e5fc] flex items-center justify-center text-primary font-semibold text-sm">
                        {initials(customerName)}
                      </div>
                      <div>
                        <p className="font-bold text-text-dark leading-tight">
                          {customerName}
                        </p>
                        {customerEmail && (
                          <p className="text-text-primary text-xs mt-0.5">
                            {customerEmail}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-5 font-bold text-text-dark whitespace-nowrap">
                    {loanType}
                  </td>
                  <td className="px-2 py-5 font-bold text-text-dark whitespace-nowrap">
                    {amount}
                  </td>
                  <td className="px-2 py-5">
                    {lenderName !== "—" ? (
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <div
                          className={`w-8 h-8 shrink-0 rounded-md flex items-center justify-center ${lenderBadge.bg}`}
                        >
                          <span
                            className={`text-[10px] font-bold ${lenderBadge.text}`}
                          >
                            {lenderBadge.initials}
                          </span>
                        </div>
                        <span className="font-bold text-text-dark">
                          {lenderName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-text-primary">Not selected</span>
                    )}
                  </td>
                  <td className="px-2 py-5">
                    <span
                      className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap ${
                        statusStyles[statusLabel] ?? "bg-gray-200 text-text-dark"
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                  <td className="px-2 py-5 whitespace-nowrap">
                    <p className="text-text-dark font-medium text-sm">
                      {updated}
                    </p>
                  </td>
                  <td className="px-4 py-5 text-right whitespace-nowrap">
                    {isDraft ? (
                      <Link
                        href={`/dashboard/create-scenarios?draftId=${row.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-xs font-semibold transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Resume Draft</span>
                      </Link>
                    ) : (
                      <Link
                        href={`/dashboard/scenarios/${row.publicId || row.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-xs font-semibold transition-colors"
                      >
                        <span>View</span>
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
