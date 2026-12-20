"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  FileText,
  Image as ImageIcon,
  Trash2,
  Upload,
} from "lucide-react";

const DOCUMENT_SLOTS = [
  {
    type: "photo_id",
    title: "Photo ID",
    description: "Driver licence (front & back) or passport",
  },
  {
    type: "credit_licence",
    title: "Credit Licence / ACR Certificate",
    description: "Australian Credit Licence or Credit Representative certificate",
  },
  {
    type: "association_certificate",
    title: "Accreditation Certificate",
    description: "MFAA or FBAA membership certificate",
  },
  {
    type: "pi_insurance",
    title: "Professional Indemnity Insurance",
    description: "Current certificate of currency",
    hasExpiry: true,
  },
];

function formatFileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function resolveDocumentUrl(uploaded) {
  if (!uploaded) return null;
  const raw =
    uploaded.fileUrl ||
    uploaded.url ||
    uploaded.documentUrl ||
    uploaded.signedUrl ||
    uploaded.filePath ||
    uploaded.path ||
    uploaded.previewUrl ||
    null;
  if (!raw) return null;
  if (/^(https?:|blob:|data:)/i.test(raw)) return raw;
  const apiOrigin = (
    process.env.NEXT_PUBLIC_API_URL || "https://zannat.nsrdev.com/api/v1"
  ).replace(/\/api\/v1\/?$/, "");
  return `${apiOrigin}${raw.startsWith("/") ? raw : `/${raw}`}`;
}

function getMimeLabel(mimeType, fileName = "") {
  const mime = (mimeType || "").toLowerCase();
  if (mime.includes("pdf")) return "PDF";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "JPEG";
  if (mime.includes("png")) return "PNG";
  if (mime.includes("webp")) return "WEBP";
  const ext = fileName.split(".").pop();
  return ext && ext.length <= 5 ? ext.toUpperCase() : "";
}

function isImageMime(mimeType, fileName = "") {
  const mime = (mimeType || "").toLowerCase();
  if (mime.startsWith("image/")) return true;
  return /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName);
}

function getDocStatusBadge(status) {
  const s = (status || "").toLowerCase();
  if (!s || s === "uploaded") return null;
  if (s === "verified" || s === "approved") {
    return { label: "Verified", cls: "bg-[#dcfce7] text-[#16a34a]" };
  }
  if (s === "rejected") {
    return { label: "Rejected", cls: "bg-[#fef2f2] text-[#dc2626]" };
  }
  return { label: status, cls: "bg-[#fef3c7] text-[#d97706]" };
}

export default function Step4Documents({
  documents,
  piExpiryDate,
  onPiExpiryChange,
  onUpload,
  onDelete,
  uploadingType,
  onPrevious,
  onSaveDraft,
  onNext,
  isSavingDraft,
}) {
  const fileInputRefs = useRef({});
  const [dragOverType, setDragOverType] = useState(null);

  const handleFileSelect = (docType, file) => {
    if (!file) return;
    onUpload(docType, file);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 space-y-6 shadow-2xs">
      <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-text-dark">
            Required Documents
          </h3>
          <p className="text-xs text-text-primary mt-0.5">
            Each document is reviewed by the Zannat team before your account is
            approved.
          </p>
        </div>

        <div className="space-y-4">
          {DOCUMENT_SLOTS.map((slot) => {
            const uploaded = documents[slot.type];
            const isUploading = uploadingType === slot.type;
            const isDragging = dragOverType === slot.type;

            return (
              <div
                key={slot.type}
                className="bg-[#f8f9fa] border border-gray-200/60 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#eef2ff] flex items-center justify-center text-primary shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-text-dark">
                        {slot.title}
                      </h4>
                      <p className="text-xs text-text-primary mt-0.5">
                        {slot.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {uploaded &&
                      (() => {
                        const statusBadge = getDocStatusBadge(uploaded.status);
                        return statusBadge ? (
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusBadge.cls}`}
                          >
                            {statusBadge.label}
                          </span>
                        ) : null;
                      })()}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        uploaded
                          ? "bg-[#dcfce7] text-[#16a34a]"
                          : "bg-[#fef3c7] text-[#d97706]"
                      }`}
                    >
                      {uploaded ? "Uploaded" : "Required"}
                    </span>
                  </div>
                </div>

                {/* Uploaded File Pill or Upload Dropzone */}
                <div
                  className={
                    slot.hasExpiry
                      ? "grid grid-cols-1 md:grid-cols-12 gap-4 items-center pl-0 sm:pl-12"
                      : "pl-0 sm:pl-12"
                  }
                >
                  <div className={slot.hasExpiry ? "md:col-span-6" : ""}>
                    {uploaded ? (
                      <div className="flex items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl px-4 py-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isImageMime(
                            uploaded.mimeType,
                            uploaded.originalFileName || uploaded.fileName
                          ) ? (
                            <ImageIcon className="w-4 h-4 text-[#16a34a] shrink-0" />
                          ) : (
                            <FileText className="w-4 h-4 text-[#ef4444] shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-text-dark truncate">
                              {uploaded.originalFileName ||
                                uploaded.fileName ||
                                uploaded.name ||
                                "document"}
                            </p>
                            <p className="text-[11px] text-text-primary">
                              {[
                                getMimeLabel(
                                  uploaded.mimeType,
                                  uploaded.originalFileName || uploaded.fileName
                                ),
                                uploaded.fileSize
                                  ? formatFileSize(uploaded.fileSize)
                                  : "",
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {(() => {
                            const docUrl = resolveDocumentUrl(uploaded);
                            return docUrl ? (
                              <a
                                href={docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-[#eef2ff] rounded-lg transition-colors"
                                aria-label={`View ${slot.title}`}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View</span>
                              </a>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-400 rounded-lg cursor-not-allowed"
                                title="Document preview URL not available"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View</span>
                              </button>
                            );
                          })()}
                          <button
                            type="button"
                            onClick={() => onDelete(slot.type)}
                            className="p-1.5 text-text-primary hover:text-[#ef4444] rounded-lg transition-colors cursor-pointer"
                            aria-label={`Remove ${slot.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRefs.current[slot.type]?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverType(slot.type);
                        }}
                        onDragLeave={() => setDragOverType(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOverType(null);
                          const file = e.dataTransfer.files?.[0];
                          handleFileSelect(slot.type, file);
                        }}
                        className={`border-2 border-dashed rounded-xl px-4 py-5 text-center cursor-pointer transition-colors bg-white ${
                          isDragging
                            ? "border-primary bg-[#eef2ff]/40"
                            : "border-gray-200 hover:border-primary/60"
                        }`}
                      >
                        <input
                          ref={(el) => {
                            fileInputRefs.current[slot.type] = el;
                          }}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            handleFileSelect(slot.type, file);
                            e.target.value = "";
                          }}
                        />
                        <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-text-primary">
                          <Upload className="w-4 h-4 text-primary" />
                          <span>
                            {isUploading ? (
                              "Uploading..."
                            ) : (
                              <>
                                Drag &amp; drop or{" "}
                                <span className="text-primary font-semibold">
                                  browse files
                                </span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {slot.hasExpiry && (
                    <div className="md:col-span-6 flex flex-col sm:flex-row sm:items-center gap-2">
                      <label className="text-xs font-semibold text-text-dark whitespace-nowrap">
                        Policy Expiry Date*
                      </label>
                      <input
                        type="date"
                        value={piExpiryDate}
                        onChange={(e) => onPiExpiryChange(e.target.value)}
                        className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-text-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  )}
                </div>

                {slot.hasExpiry && (
                  <p className="text-[11px] text-text-primary pl-0 sm:pl-12">
                    We&apos;ll remind you before it expires.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrevious}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark text-sm font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSavingDraft}
            className="px-5 py-2.5 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSavingDraft ? "Saving..." : "Save as Draft"}
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4f6bf5] hover:bg-blue-600 text-white text-sm font-semibold transition-colors shadow-xs cursor-pointer"
          >
            <span>Continue to Joining Fee</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
