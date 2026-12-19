import { apiDelete, apiGet, apiPost, apiPut } from "./client";

/**
 * Get broker onboarding status, timeline, profile, joining fee config, and rejected items.
 * GET /api/v1/broker-onboarding/status
 */
export async function getOnboardingStatus() {
  return apiGet("/broker-onboarding/status");
}

/**
 * Get combined onboarding draft (personal, business, professional, documents, joiningFeeConfig, latestPayment).
 * GET /api/v1/broker-onboarding/draft
 */
export async function getOnboardingDraft() {
  return apiGet("/broker-onboarding/draft");
}

/**
 * Save partial onboarding draft.
 * PUT /api/v1/broker-onboarding/draft
 */
export async function saveOnboardingDraft(payload) {
  return apiPut("/broker-onboarding/draft", payload);
}

/**
 * Get a specific onboarding step (1–5).
 * GET /api/v1/broker-onboarding/step/{step}
 */
export async function getOnboardingStep(step) {
  return apiGet(`/broker-onboarding/step/${step}`);
}

/**
 * Save a specific onboarding step (1, 2, or 3).
 * PUT /api/v1/broker-onboarding/step/{step}
 */
export async function saveOnboardingStep(step, payload) {
  return apiPut(`/broker-onboarding/step/${step}`, payload);
}

/**
 * Upload an onboarding document (multipart/form-data).
 * POST /api/v1/broker-onboarding/documents/upload
 * @param {Object} params
 * @param {"photo_id"|"credit_licence"|"association_certificate"|"pi_insurance"} params.documentType
 * @param {File} params.file
 * @param {string} [params.expiryDate] - Required when documentType is "pi_insurance"
 */
export async function uploadOnboardingDocument({
  documentType,
  file,
  expiryDate,
}) {
  const formData = new FormData();
  formData.append("documentType", documentType);
  formData.append("file", file);
  if (expiryDate) {
    formData.append("expiryDate", expiryDate);
  }
  return apiPost("/broker-onboarding/documents/upload", formData);
}

/**
 * Delete an uploaded onboarding document.
 * DELETE /api/v1/broker-onboarding/documents/{documentType}
 */
export async function deleteOnboardingDocument(documentType) {
  return apiDelete(`/broker-onboarding/documents/${documentType}`);
}

/**
 * Get active joining fee bank transfer config and broker reference code.
 * GET /api/v1/broker-onboarding/joining-fee-config
 */
export async function getJoiningFeeConfig() {
  return apiGet("/broker-onboarding/joining-fee-config");
}

/**
 * Upload joining fee payment proof (multipart/form-data).
 * POST /api/v1/broker-onboarding/joining-fee/upload
 * @param {Object} params
 * @param {string} params.transferDate
 * @param {string} params.referenceNumber
 * @param {File} params.receipt
 * @param {number} [params.amount]
 * @param {string} [params.currency]
 */
export async function uploadJoiningFeeProof({
  transferDate,
  referenceNumber,
  receipt,
  amount,
  currency = "AUD",
}) {
  const formData = new FormData();
  formData.append("transferDate", transferDate);
  formData.append("referenceNumber", referenceNumber);
  formData.append("receipt", receipt);
  if (amount !== undefined && amount !== null) {
    formData.append("amount", String(amount));
  }
  if (currency) {
    formData.append("currency", currency);
  }
  return apiPost("/broker-onboarding/joining-fee/upload", formData);
}

/**
 * Submit completed onboarding application for admin review.
 * POST /api/v1/broker-onboarding/submit
 */
export async function submitOnboarding() {
  return apiPost("/broker-onboarding/submit", {});
}

/**
 * Resubmit onboarding application after fixing rejected items.
 * POST /api/v1/broker-onboarding/resubmit
 */
export async function resubmitOnboarding() {
  return apiPost("/broker-onboarding/resubmit", {});
}

/**
 * Reapply after rejection (hydrates previous details into draft).
 * POST /api/v1/broker-onboarding/reapply
 */
export async function reapplyOnboarding() {
  return apiPost("/broker-onboarding/reapply", {});
}

/**
 * Fetch available loan categories for Step 3 specialisations.
 * GET /api/v1/loanCategory/forAll
 */
export async function getLoanCategories() {
  return apiGet("/loanCategory/forAll", { auth: false });
}
