"use client";
import { Search, ChevronDown, Calendar, RotateCcw } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "accepted", label: "Accepted" },
  { value: "in_progress", label: "In Progress" },
  { value: "submitted_to_lender", label: "Submitted to Lender" },
  { value: "conditional", label: "Conditional" },
  { value: "approved", label: "Approved" },
  { value: "settled", label: "Settled" },
  { value: "completed", label: "Completed" },
  { value: "declined", label: "Declined" },
  { value: "cancelled", label: "Cancelled" },
];

const SORT_OPTIONS = [
  "Recently Updated",
  "Oldest First",
  "Amount: High to Low",
  "Amount: Low to High",
];

export default function ScenariosFilters({
  search = "",
  onSearchChange,
  status = "",
  onStatusChange,
  loanType = "All Loan Types",
  onLoanTypeChange,
  lender = "All Lenders",
  onLenderChange,
  sortBy = "Recently Updated",
  onSortByChange,
  loanTypeOptions = ["All Loan Types", "Home Loan", "Auto Loan", "Personal Loan"],
  lenderOptions = ["All Lenders", "ANZ", "NAB", "Westpac"],
  onClear,
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Row 1: search + dropdown filters */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex items-center gap-2 flex-1 bg-white border border-gray-200 rounded-xl px-4 py-3">
          <Search className="w-4 h-4 text-text-primary shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search by scenario ID or customer..."
            className="w-full text-sm text-text-dark placeholder:text-text-primary outline-none"
          />
        </div>

        <div className="relative">
          <select
            value={status}
            onChange={(e) => onStatusChange?.(e.target.value)}
            className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-text-dark outline-none cursor-pointer w-full lg:w-auto"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={loanType}
            onChange={(e) => onLoanTypeChange?.(e.target.value)}
            className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-text-dark outline-none cursor-pointer w-full lg:w-auto"
          >
            {loanTypeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={lender}
            onChange={(e) => onLenderChange?.(e.target.value)}
            className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-text-dark outline-none cursor-pointer w-full lg:w-auto"
          >
            {lenderOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <button
          type="button"
          className="flex items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-text-dark whitespace-nowrap"
        >
          Date: Last 90 days
          <Calendar className="w-4 h-4 text-text-dark" />
        </button>
      </div>

      {/* Row 2: sort by + clear filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-text-primary text-sm">Sort by:</span>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => onSortByChange?.(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-2.5 text-sm font-semibold text-text-dark outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-2 bg-[#f0f1f3] hover:bg-gray-200 px-4 py-2.5 rounded-xl text-sm font-semibold text-text-dark cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Clear Filters
        </button>
      </div>
    </div>
  );
}
