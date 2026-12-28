"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Ban,
  Check,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Users,
} from "lucide-react";
import { resolveAssetUrl } from "@/lib/api/client";
import {
  cancelAdminScenario,
  getAdminScenarioById,
  getApprovedBrokers,
  reassignAdminScenarioBroker,
  updateAdminScenarioStatus,
} from "@/lib/api/loanScenarios";
import { useToast } from "@/components/ui/ToastProvider";
import {
  CancelScenarioModal,
  ChangeStatusModal,
  ReassignBrokerModal,
} from "./SuperAdminScenarioModals";

const PIPELINE_STEPS = [
  { key: "submitted", label: "Submitted" },
  { key: "under_review", label: "Under Review" },
  { key: "accepted", label: "Accepted" },
  { key: "in_progress", label: "In Progress" },
  { key: "submitted_to_lender", label: "To Lender" },
  { key: "conditional", label: "Conditional" },
  { key: "approved", label: "Approved" },
  { key: "settled", label: "Settled" },
];

const DOC_LABELS = [
  { key: "driverLicenseFront", label: "Driver Licence (Front)" },
  { key: "driverLicenseRear", label: "Driver Licence (Rear)" },
  { key: "medicareOrPassport", label: "Medicare Card or Passport" },
  { key: "lastPayslip", label: "Most Recent Payslip" },
  { key: "secondLastPayslip", label: "Second Most Recent Payslip" },
];

export default function SuperAdminScenarioDetailPage() {
  const params = useParams();
  const id = params?.id;
  const { toast } = useToast();

  const [scenario, setScenario] = useState(null);
  const [brokers, setBrokers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [sRes, bRes] = await Promise.allSettled([
        getAdminScenarioById(id),
        getApprovedBrokers(),
      ]);
      if (sRes.status === "fulfilled" && sRes.value?.data) {
        setScenario(sRes.value.data);
      } else {
        setScenario(null);
      }
      if (bRes.status === "fulfilled") {
        const list = Array.isArray(bRes.value?.data)
          ? bRes.value.data
          : bRes.value?.data?.brokers || bRes.value?.data?.items || [];
        setBrokers(list);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to load scenario details.");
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
  const currentStepIdx = PIPELINE_STEPS.findIndex(
    (s) => s.key === scenario.status
  );
  const amount = scenario.personalDetails?.loanAmount;
  const purpose = scenario.personalDetails?.typeOfHomeLoan;
  const docs = scenario.documents || {};
  const history = Array.isArray(scenario.statusHistory)
    ? scenario.statusHistory
    : [];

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
          <p className="text-sm text-text-primary mt-1">
            {scenario.source === "website" ? "Website scenario" : "Manual scenario"}
            {scenario.loanCategory?.name ? ` · ${scenario.loanCategory.name}` : ""}
            {amount ? ` · $${Number(amount).toLocaleString()}` : ""}
            {scenario.broker?.fullName
              ? ` · Broker: ${scenario.broker.fullName}`
              : " · Unassigned"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowCancelModal(true)}
            disabled={scenario.status === "cancelled"}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 text-red-500 bg-white hover:bg-red-50 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Ban className="w-4 h-4" />
            Cancel Scenario
          </button>
          <button
            type="button"
            onClick={() => setShowReassignModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-text-dark bg-white hover:bg-gray-50 text-xs font-semibold cursor-pointer"
          >
            <Users className="w-4 h-4" />
            Reassign Broker
          </button>
          <button
            type="button"
            onClick={() => setShowStatusModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4f6bf5] text-white hover:bg-[#405bd8] text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Change Status
          </button>
        </div>
      </div>

      {/* 8-Step Progress Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[680px]">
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Customer & Loan */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Customer & Loan
            </h2>
            <div className="bg-[#f8f9fa] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-text-primary">Customer</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {scenario.customer?.fullName || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Email</p>
                <p className="font-semibold text-text-dark mt-0.5 break-all">
                  {scenario.customer?.email || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Phone</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {scenario.customer?.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Loan type</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {scenario.loanCategory?.name || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Amount</p>
                <p className="font-semibold text-text-dark mt-0.5">
                  {amount ? `$${Number(amount).toLocaleString()}` : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-primary">Purpose</p>
                <p className="font-semibold text-text-dark mt-0.5 capitalize">
                  {purpose ? String(purpose).replace(/([A-Z])/g, " $1") : "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Documents Checklist */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-text-dark">
                Documents Checklist
              </h2>
              <p className="text-xs text-text-primary mt-0.5">
                From the {scenario.lender?.name || "lender"} requirements for this
                product.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DOC_LABELS.map((doc) => {
                const rawDoc = docs[doc.key];
                const filePath =
                  typeof rawDoc === "string"
                    ? rawDoc
                    : rawDoc?.filePath || rawDoc?.url || null;
                const fileUrl = filePath ? resolveAssetUrl(filePath) : null;
                const provided = Boolean(filePath);
                return (
                  <div
                    key={doc.key}
                    className="flex items-center justify-between gap-2 bg-[#f8f9fa] rounded-xl px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5 text-sm font-medium text-text-dark min-w-0">
                      <FileText className="w-4 h-4 text-primary shrink-0" />
                      <span className="truncate">{doc.label}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {fileUrl && (
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`View ${doc.label}`}
                          className="w-7 h-7 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-primary transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          provided
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {provided ? "Provided" : "Missing"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Lender & Product */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Lender & Product
            </h2>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#004165] text-white font-bold text-xs flex items-center justify-center shrink-0">
                {(scenario.lender?.name || "LN").slice(0, 3).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-text-dark text-sm">
                  {scenario.lender?.name || "Not selected"}
                </p>
                <p className="text-xs text-text-primary">
                  {scenario.loanCategory?.name || "—"}
                </p>
              </div>
            </div>
            {scenario.lenderProduct?.eligibilityNote && (
              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs text-text-primary">Eligibility Note</p>
                <p className="text-xs font-medium text-text-dark mt-1">
                  {scenario.lenderProduct.eligibilityNote}
                </p>
              </div>
            )}
          </div>

          {/* Status History */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-base font-bold text-text-dark">
              Status History
            </h2>
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-xs text-text-primary">No status history yet.</p>
              ) : (
                history.map((h, i) => (
                  <div key={h.id || i} className="flex items-start gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4f6bf5] mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-text-dark capitalize">
                        {String(h.toStatus || h.eventType || "Updated").replace(
                          /_/g,
                          " "
                        )}
                      </p>
                      <p className="text-xs text-text-primary">
                        {h.createdAt
                          ? new Date(h.createdAt).toLocaleDateString("en-AU", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : ""}
                        {h.reason ? ` · ${h.reason}` : ""}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <p className="text-[11px] text-text-primary pt-3 border-t border-gray-100">
              Every change records who made it, when and why.
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ChangeStatusModal
        isOpen={showStatusModal}
        scenarioCode={code}
        currentStatusLabel={String(scenario.status || "submitted").replace(
          /_/g,
          " "
        )}
        isSubmitting={isSubmitting}
        onClose={() => setShowStatusModal(false)}
        onSubmit={async (payload) => {
          setIsSubmitting(true);
          try {
            await updateAdminScenarioStatus(id, payload);
            toast.success(`${code} status updated`);
            setShowStatusModal(false);
            await fetchDetail();
          } catch (err) {
            toast.error(err?.message || "Failed to update status.");
          } finally {
            setIsSubmitting(false);
          }
        }}
      />

      <CancelScenarioModal
        isOpen={showCancelModal}
        scenarioCode={code}
        isSubmitting={isSubmitting}
        onClose={() => setShowCancelModal(false)}
        onSubmit={async (payload) => {
          setIsSubmitting(true);
          try {
            await cancelAdminScenario(id, payload);
            toast.success(`${code} cancelled`);
            setShowCancelModal(false);
            await fetchDetail();
          } catch (err) {
            toast.error(err?.message || "Failed to cancel scenario.");
          } finally {
            setIsSubmitting(false);
          }
        }}
      />

      <ReassignBrokerModal
        isOpen={showReassignModal}
        scenarioCode={code}
        brokers={brokers}
        isSubmitting={isSubmitting}
        onClose={() => setShowReassignModal(false)}
        onSubmit={async (payload) => {
          setIsSubmitting(true);
          try {
            await reassignAdminScenarioBroker(id, payload);
            toast.success(`${code} reassigned`);
            setShowReassignModal(false);
            await fetchDetail();
          } catch (err) {
            toast.error(err?.message || "Failed to reassign broker.");
          } finally {
            setIsSubmitting(false);
          }
        }}
      />
    </section>
  );
}
