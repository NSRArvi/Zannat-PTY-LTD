"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { getBrokerScenarioById } from "@/lib/api/loanScenarios";
import { resolveAssetUrl } from "@/lib/api/client";
import { useToast } from "@/components/ui/ToastProvider";

const PIPELINE_STEPS = [
  { key: "draft", label: "Draft" },
  { key: "submitted", label: "Submitted" },
  { key: "under_review", label: "Under Review" },
  { key: "accepted", label: "Accepted" },
  { key: "in_progress", label: "In Progress" },
  { key: "submitted_to_lender", label: "Submitted to Lender" },
  { key: "conditional", label: "Conditional" },
  { key: "approved", label: "Approved" },
  { key: "settled", label: "Settled" },
];

const DOC_ITEMS = [
  { key: "driverLicenseFront", label: "Driver Licence (Front)" },
  { key: "driverLicenseRear", label: "Driver Licence (Rear)" },
  { key: "medicareOrPassport", label: "Medicare Card or Passport" },
  { key: "lastPayslip", label: "Most Recent Payslip" },
  { key: "secondLastPayslip", label: "Second Most Recent Payslip" },
];

function fmtMoney(v) {
  if (v === null || v === undefined || v === "") return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return `$ ${n.toLocaleString()}`;
}

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtEnum(val) {
  if (!val) return "—";
  return String(val)
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export default function BrokerScenarioDetailPage() {
  const params = useParams();
  const id = params?.id;
  const { toast } = useToast();

  const [scenario, setScenario] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const res = await getBrokerScenarioById(id);
      setScenario(res?.data || null);
    } catch (err) {
      toast.error(err?.message || "Failed to load scenario.");
      setScenario(null);
    } finally {
      setIsLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchDetail();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchDetail]);

  if (isLoading) {
    return (
      <div className="py-20 flex items-center justify-center text-text-primary gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading scenario...
      </div>
    );
  }

  if (!scenario) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-text-primary">
        Scenario not found.
      </div>
    );
  }

  const code = scenario.scenarioSerialNumber || `SCN ${scenario.id}`;
  const pd = scenario.personalDetails || {};
  const ia = scenario.incomeAndAssets || {};
  const el = scenario.expensesLiabilities || {};
  const no = scenario.needsObjectives || {};
  const docs = scenario.documents || {};
  const history = Array.isArray(scenario.statusHistory)
    ? scenario.statusHistory
    : [];

  const currentStepIdx = PIPELINE_STEPS.findIndex(
    (s) => s.key === scenario.status
  );

  const customerInitials = (scenario.customer?.fullName || "CU")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-text-dark">{code}</h1>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#818cf8] text-white capitalize">
              {String(scenario.status || "submitted").replace(/_/g, " ")}
            </span>
          </div>
          <p className="text-xs text-text-primary mt-1">
            Created {fmtDateTime(scenario.createdAt)} · Last updated{" "}
            {fmtDateTime(scenario.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-xs font-semibold cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            Messages
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark text-xs font-semibold cursor-pointer"
          >
            Change Status
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4f6bf5] text-white hover:bg-[#405bd8] text-xs font-semibold cursor-pointer"
          >
            More Action
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 9-Step Progress Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[760px]">
          {PIPELINE_STEPS.map((step, idx) => {
            const isDone = currentStepIdx > idx;
            const isCurrent = currentStepIdx === idx;
            return (
              <div key={step.key} className="flex-1 flex items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      isDone
                        ? "bg-[#22c55e] text-white"
                        : isCurrent
                        ? "bg-[#4f6bf5] text-white"
                        : "bg-gray-100 border border-gray-200 text-text-primary"
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5" /> : null}
                  </div>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      isCurrent
                        ? "text-text-dark font-semibold"
                        : "text-text-primary"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-[2px] mx-2 -mt-5 ${
                      isDone ? "bg-[#22c55e]" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Loan Details */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">Loan Details</h2>
            <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">
                  Loan Amount Looking to Borrow (AUD)*
                </p>
                <p className="font-bold text-text-dark mt-1">
                  {fmtMoney(pd.loanAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Type of Home Loan</p>
                <p className="font-bold text-text-dark mt-1">
                  {fmtEnum(pd.typeOfHomeLoan)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">
                  Citizenship Status in Australia
                </p>
                <p className="font-bold text-text-dark mt-1">
                  {fmtEnum(pd.citizenshipStatus)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Who is Applying?</p>
                <p className="font-bold text-text-dark mt-1">
                  {fmtEnum(pd.whoIsApplying)}
                </p>
              </div>
            </div>
          </div>

          {/* Current & Previous Address */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <h2 className="text-base font-bold text-text-dark">
                Current Address
              </h2>
              <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-text-primary">Current Address</p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {pd.currentAddress || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">
                    Status of Current Address
                  </p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {fmtEnum(pd.currentAddressStatus)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">
                    Agency / Landlord Name
                  </p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {pd.landlordName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">Monthly Rent</p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {fmtMoney(pd.monthlyRent)}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-text-primary">
                    Starting Date of Living
                  </p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {fmtDate(pd.currentAddressStartDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <h2 className="text-base font-bold text-text-dark">
                Previous Address
              </h2>
              <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-text-primary">Previous Address</p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {pd.previousAddress || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">
                    Status of Previous Address
                  </p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {fmtEnum(pd.previousAddressStatus)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">
                    Agency / Landlord Name
                  </p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {pd.prevLandlordName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">Monthly Rent</p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {fmtMoney(pd.prevMonthlyRent)}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-text-primary">
                    Starting Date of Living
                  </p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {fmtDate(pd.prevAddressStartDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Marital Status & Accountant Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <h2 className="text-base font-bold text-text-dark">
                Marital status
              </h2>
              <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-text-primary">Marital Status</p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {fmtEnum(pd.maritalStatus)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">Dependents</p>
                  <p className="font-bold text-text-dark mt-0.5">
                    {pd.dependentsCount ?? 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <h2 className="text-base font-bold text-text-dark">
                Accountant Details
              </h2>
              <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-text-primary">Name</p>
                  <p className="font-bold text-text-dark mt-0.5 truncate">
                    {pd.accountantName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">Phone Number</p>
                  <p className="font-bold text-text-dark mt-0.5 truncate">
                    {pd.accountantPhone || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-primary">Email</p>
                  <p className="font-bold text-text-dark mt-0.5 truncate">
                    {pd.accountantEmail || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Employment & Income Status */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Employment & Income Status
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">
                  Current Employment Status
                </p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtEnum(ia.employmentStatus)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Occupation</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {ia.occupation || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Employers Name</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {ia.employerName || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Employers Phone</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {ia.employerPhone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">
                  Starting Date of The Job
                </p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtDate(ia.jobStartDate)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-5 pt-2 border-t border-gray-200/60">
                <p className="text-xs text-text-primary">
                  Income After Tax Per Week
                </p>
                <p className="font-bold text-primary mt-0.5">
                  {fmtMoney(ia.incomeAfterTaxPerWeek)}
                </p>
              </div>
            </div>
          </div>

          {/* Approximate Asset Values */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Approximate Asset Values
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">
                  Real Estate / Land / House Value
                </p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtMoney(ia.realEstateValue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Superannuation</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtMoney(ia.superannuationValue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">
                  Existing Vehicles Value
                </p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtMoney(ia.vehiclesValue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Home Contents Value</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtMoney(ia.homeContentsValue)}
                </p>
              </div>
            </div>
          </div>

          {/* Expense & Liabilities */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Expense & Liabilities
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">
                  Monthly Share of Rent at Current Address
                </p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtMoney(el.rentShare)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">
                  Monthly Spending on Food, Entertainment, Clothing
                </p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtMoney(el.foodEntertainmentClothing)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">
                  Monthly Spending on Utilities, Insurance, Mobile Etc
                </p>
                <p className="font-bold text-text-dark mt-0.5">
                  {fmtMoney(el.utilitiesInsuranceMobile)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Credit Card</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {el.hasCreditCard ? "Yes" : "No"}
                </p>
              </div>
              {el.hasCreditCard && (
                <>
                  <div>
                    <p className="text-xs text-text-primary">
                      Credit Card Provider Bank
                    </p>
                    <p className="font-bold text-text-dark mt-0.5">
                      {el.creditCardProvider || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-primary">
                      Card Limit / Combined Owing
                    </p>
                    <p className="font-bold text-text-dark mt-0.5">
                      {fmtMoney(el.creditCardLimit)} /{" "}
                      {fmtMoney(el.combinedAmountOwed)}
                    </p>
                  </div>
                </>
              )}
              <div>
                <p className="text-xs text-text-primary">Other Loans</p>
                <p className="font-bold text-text-dark mt-0.5">
                  {el.hasOtherLoan ? "Yes" : "No"}
                </p>
              </div>
              {el.hasOtherLoan && (
                <>
                  <div>
                    <p className="text-xs text-text-primary">Amount Owing</p>
                    <p className="font-bold text-text-dark mt-0.5">
                      {fmtMoney(el.otherLoanAmountOwed)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-primary">
                      Monthly Repayment
                    </p>
                    <p className="font-bold text-text-dark mt-0.5">
                      {fmtMoney(el.otherLoanMonthlyRepayment)}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Compliance Answers */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Compliance Answers
            </h2>
            <div className="space-y-3 text-sm">
              <div className="bg-[#f8f9fa] rounded-xl p-4">
                <p className="text-xs text-text-primary">
                  Does The Customer Anticipate Any Changes That Could Adversely
                  Impact His Ability To Repay This Loan?
                </p>
                <p className="font-bold text-text-dark mt-1">
                  {no.anticipateChanges ? "Yes" : "No"}
                </p>
                {no.anticipateChanges && no.anticipateChangesComment && (
                  <p className="text-xs text-text-primary mt-1.5">
                    {no.anticipateChangesComment}
                  </p>
                )}
              </div>
              <div className="bg-[#f8f9fa] rounded-xl p-4">
                <p className="text-xs text-text-primary">
                  What is Customer&apos;s Level of Financial Experience?
                </p>
                <p className="font-bold text-text-dark mt-1">
                  {fmtEnum(no.financialExperience)}
                </p>
              </div>
              <div className="bg-[#f8f9fa] rounded-xl p-4">
                <p className="text-xs text-text-primary">
                  Does The Customer Has an Emergency Fund, Liquid Asset or
                  Insurance?
                </p>
                <p className="font-bold text-text-dark mt-1">
                  {no.hasEmergencyFund ? "Yes" : "No"}
                </p>
                {no.hasEmergencyFund && no.emergencyFundComment && (
                  <p className="text-xs text-text-primary mt-1.5">
                    {no.emergencyFundComment}
                  </p>
                )}
              </div>
              <div className="bg-[#f8f9fa] rounded-xl p-4">
                <p className="text-xs text-text-primary">
                  Had Repayment Problems?
                </p>
                <p className="font-bold text-text-dark mt-1">
                  {no.hadRepaymentProblems ? "Yes" : "No"}
                </p>
              </div>
              <div className="bg-[#f8f9fa] rounded-xl p-4">
                <p className="text-xs text-text-primary">
                  Has Unsatisfied Judgments?
                </p>
                <p className="font-bold text-text-dark mt-1">
                  {no.hasUnsatisfiedJudgments ? "Yes" : "No"}
                </p>
              </div>
            </div>
          </div>

          {/* Activity & Status History */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Activity & Status History
            </h2>
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-xs text-text-primary">No activity yet.</p>
              ) : (
                history.map((h, i) => (
                  <div
                    key={h.id || i}
                    className="flex items-start justify-between gap-4 bg-[#f8f9fa] rounded-xl px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-text-dark capitalize">
                        {String(h.toStatus || h.eventType || "Updated").replace(
                          /_/g,
                          " "
                        )}
                      </p>
                      {h.reason && (
                        <p className="text-xs text-text-primary mt-0.5">
                          {h.reason}
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-text-primary whitespace-nowrap">
                      {fmtDateTime(h.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Customer */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-3">
            <h2 className="text-base font-bold text-text-dark">Customer</h2>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#e4e5fc] text-primary font-bold text-xs flex items-center justify-center shrink-0">
                {customerInitials}
              </div>
              <div>
                <p className="font-bold text-text-dark text-sm">
                  {scenario.customer?.fullName || "—"}
                </p>
                <p className="text-xs text-text-primary">
                  {scenario.customer?.email || ""}
                </p>
              </div>
            </div>
          </div>

          {/* Scenario Summary */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-3">
            <h2 className="text-base font-bold text-text-dark">
              Scenario Summary
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-text-primary">Scenario ID</span>
                <span className="font-bold text-text-dark">{code}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-primary">Created On</span>
                <span className="font-semibold text-text-dark">
                  {fmtDateTime(scenario.createdAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-primary">Last Update</span>
                <span className="font-semibold text-text-dark">
                  {fmtDateTime(scenario.updatedAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">Documents</h2>
            <div className="space-y-3">
              {DOC_ITEMS.map((doc) => {
                const raw = docs[doc.key];
                const filePath =
                  typeof raw === "string"
                    ? raw
                    : raw?.filePath || raw?.url || null;
                const url = filePath ? resolveAssetUrl(filePath) : null;
                return (
                  <div
                    key={doc.key}
                    className="flex items-center justify-between gap-2 bg-[#f8f9fa] rounded-xl px-3.5 py-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-xs font-semibold text-text-dark truncate">
                        {doc.label}
                      </span>
                    </div>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
                      >
                        View File
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] font-semibold text-red-500 shrink-0">
                        Missing
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lender & Application */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-3">
            <h2 className="text-base font-bold text-text-dark">
              Lender & Application
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-text-primary">Selected Lender</span>
                <span className="font-bold text-text-dark">
                  {scenario.lender?.name || "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-primary">Product</span>
                <span className="font-semibold text-text-dark">
                  {scenario.loanCategory?.name || "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-primary">Status</span>
                <span className="font-semibold text-primary capitalize">
                  {String(scenario.status || "submitted").replace(/_/g, " ")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
