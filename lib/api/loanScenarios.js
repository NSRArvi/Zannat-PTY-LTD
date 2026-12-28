import { apiDelete, apiGet, apiPost, apiPut, apiRequest } from "./client";

/**
 * Search existing clients (with previous scenarios preview) by partial query or exact email.
 * GET /api/v1/loanScenario/customer-search
 */
export async function searchScenarioCustomers(params = {}) {
  return apiGet("/loanScenario/customer-search", { params });
}

/**
 * Find existing customer by email or create a new customer for a loan scenario.
 * POST /api/v1/loanScenario/customer
 */
export async function findOrCreateScenarioCustomer(payload) {
  return apiPost("/loanScenario/customer", payload);
}

/**
 * List all saved loan scenario drafts for the logged-in broker.
 * GET /api/v1/loanScenario/drafts
 */
export async function getScenarioDrafts() {
  return apiGet("/loanScenario/drafts");
}

/**
 * Get a loan scenario draft (by draftId, customerId, or latest broker draft).
 * GET /api/v1/loanScenario/draft
 */
export async function getScenarioDraft(params = {}) {
  return apiGet("/loanScenario/draft", { params });
}

/**
 * Save or update a loan scenario draft.
 * PUT /api/v1/loanScenario/draft
 */
export async function saveScenarioDraft(payload) {
  return apiPut("/loanScenario/draft", payload);
}

/**
 * Discard a loan scenario draft.
 * DELETE /api/v1/loanScenario/draft
 */
export async function discardScenarioDraft(params = {}) {
  return apiDelete("/loanScenario/draft", { params });
}

/**
 * Discard a specific loan scenario draft by ID.
 * DELETE /api/v1/loanScenario/draft/{draftId}
 */
export async function discardScenarioDraftById(draftId) {
  return apiDelete(`/loanScenario/draft/${draftId}`);
}

/**
 * Get saved/draft data for any scenario step (1–6).
 * GET /api/v1/loanScenario/step/{step}
 */
export async function getScenarioStep(step, params = {}) {
  return apiGet(`/loanScenario/step/${step}`, { params });
}

/**
 * Validate and save scenario step 1, 2, 3, 4, or 6 into the draft.
 * PUT /api/v1/loanScenario/step/{step}
 */
export async function saveScenarioStep(step, payload) {
  return apiPut(`/loanScenario/step/${step}`, payload);
}

/**
 * Upload or replace a single required scenario document (Step 5).
 * POST /api/v1/loanScenario/documents/upload
 */
export async function uploadScenarioDocument({
  documentType,
  file,
  draftId,
  customerId,
}) {
  const formData = new FormData();
  formData.append("documentType", documentType);
  formData.append("file", file);
  if (draftId) formData.append("draftId", String(draftId));
  if (customerId) formData.append("customerId", String(customerId));
  return apiPost("/loanScenario/documents/upload", formData);
}

/**
 * Remove an uploaded document from the scenario draft (Step 5).
 * DELETE /api/v1/loanScenario/documents/{documentType}
 */
export async function deleteScenarioDocument(documentType, params = {}) {
  return apiDelete(`/loanScenario/documents/${documentType}`, { params });
}

/**
 * List active lenders and their loanCategory products (with features & eligibilityNote) for Step 6.
 * GET /api/v1/loanScenario/lenders
 */
export async function getScenarioLenders(params = {}) {
  return apiGet("/loanScenario/lenders", { params });
}

/**
 * Public list of all active lenders.
 * GET /api/v1/lender/forAll
 */
export async function getPublicLenders(params = {}) {
  return apiGet("/lender/forAll", { params, auth: false });
}

/**
 * Public list of all active loan categories.
 * GET /api/v1/loanCategory/forAll
 */
export async function getPublicLoanCategories() {
  return apiGet("/loanCategory/forAll", { auth: false });
}

/**
 * Final submit after Steps 1–6 are saved.
 * POST /api/v1/loanScenario/submit
 */
export async function submitScenario(payload) {
  return apiPost("/loanScenario/submit", payload);
}

/**
 * List loan scenarios created by the logged-in broker.
 * GET /api/v1/loanScenario
 */
export async function getBrokerScenarios(params = {}) {
  return apiGet("/loanScenario", { params });
}

/**
 * Get full detail for a broker's loan scenario.
 * GET /api/v1/loanScenario/{id}
 */
export async function getBrokerScenarioById(id) {
  return apiGet(`/loanScenario/${id}`);
}

// ---------------------------------------------------------------------------
// 1.6 Super Admin Loan Scenarios
// ---------------------------------------------------------------------------

/**
 * List all loan scenarios across the platform (Super Admin).
 * GET /api/v1/loanScenario/admin/all
 */
export async function getAdminScenarios(params = {}) {
  return apiGet("/loanScenario/admin/all", { params });
}

/**
 * Get full detail for a single loan scenario (Super Admin).
 * GET /api/v1/loanScenario/admin/{id}
 */
export async function getAdminScenarioById(id) {
  return apiGet(`/loanScenario/admin/${id}`);
}

/**
 * Update scenario status (Super Admin).
 * PATCH /api/v1/loanScenario/admin/{id}/status
 */
export async function updateAdminScenarioStatus(id, payload) {
  return apiRequest(`/loanScenario/admin/${id}/status`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * Reassign scenario to an approved broker (Super Admin).
 * PATCH /api/v1/loanScenario/admin/{id}/reassign
 */
export async function reassignAdminScenarioBroker(id, payload) {
  return apiRequest(`/loanScenario/admin/${id}/reassign`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * Cancel a loan scenario (Super Admin).
 * PATCH /api/v1/loanScenario/admin/{id}/cancel
 */
export async function cancelAdminScenario(id, payload) {
  return apiRequest(`/loanScenario/admin/${id}/cancel`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * List approved brokers for reassignment (Super Admin).
 * GET /api/v1/broker/admin/all
 */
export async function getApprovedBrokers(params = {}) {
  return apiGet("/broker/admin/all", {
    params: { status: "active", onboardingStatus: "approved", limit: 50, ...params },
  });
}
