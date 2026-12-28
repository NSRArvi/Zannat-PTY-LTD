import {
  apiGet,
  apiPatch,
  apiPost,
  clearAuthSession,
  setAuthSession,
} from "./client";

/**
 * Login as Super Admin or Sub Admin.
 * POST /api/v1/user/login
 */
export async function loginAdmin({ email, password }) {
  const response = await apiPost(
    "/user/login",
    { email, password },
    { auth: false }
  );

  const token = response?.data?.token;
  const user = response?.data?.user;

  if (token) {
    const permissions = Array.isArray(user?.permissions)
      ? user.permissions
      : [];
    setAuthSession({
      token,
      role: "super_admin",
      user,
      email: user?.email || email,
      permissions,
    });
  }

  return response;
}

/**
 * Get current authenticated admin user with roles and permissions.
 * GET /api/v1/user/me
 */
export async function getCurrentAdmin() {
  return apiGet("/user/me");
}

/**
 * Logout admin and clear local session.
 */
export function logoutAdmin() {
  clearAuthSession();
}

/**
 * Fetch paginated broker onboarding applications for admin review.
 * GET /api/v1/broker-onboarding/admin/applications
 * @param {Object} [params]
 * @param {number} [params.page=1]
 * @param {number} [params.limit=20]
 * @param {string} [params.onboardingStatus]
 * @param {string} [params.status]
 * @param {string} [params.search]
 */
export async function getAdminBrokerApplications(params = {}) {
  return apiGet("/broker-onboarding/admin/applications", { params });
}

/**
 * Get single broker application details for admin review.
 * GET /api/v1/broker-onboarding/admin/applications/{brokerId}
 */
export async function getAdminBrokerApplicationById(brokerId) {
  return apiGet(`/broker-onboarding/admin/applications/${brokerId}`);
}

/**
 * Review a broker's document.
 * PATCH /api/v1/broker-onboarding/admin/applications/{brokerId}/documents/{documentId}/review
 */
export async function reviewBrokerDocument(brokerId, documentId, payload) {
  return apiPatch(
    `/broker-onboarding/admin/applications/${brokerId}/documents/${documentId}/review`,
    payload
  );
}

/**
 * Review a broker's joining fee payment.
 * PATCH /api/v1/broker-onboarding/admin/applications/{brokerId}/payments/{paymentId}/review
 */
export async function reviewBrokerPayment(brokerId, paymentId, payload) {
  return apiPatch(
    `/broker-onboarding/admin/applications/${brokerId}/payments/${paymentId}/review`,
    payload
  );
}

/**
 * Fetch paginated list of broker joining fee payments.
 * GET /api/v1/broker-onboarding/admin/payments
 */
export async function getAdminPayments(params = {}) {
  return apiGet("/broker-onboarding/admin/payments", { params });
}

/**
 * Fetch single joining fee payment detail.
 * GET /api/v1/broker-onboarding/admin/payments/{paymentId}
 */
export async function getAdminPaymentById(paymentId) {
  return apiGet(`/broker-onboarding/admin/payments/${paymentId}`);
}

/**
 * Fetch paginated list of all brokers with filters and summary counts.
 * GET /api/v1/broker/admin/all
 */
export async function getAdminAllBrokers(params = {}) {
  return apiGet("/broker/admin/all", { params });
}

/**
 * Submit final admin decision on a broker application.
 * POST /api/v1/broker-onboarding/admin/applications/{brokerId}/decision
 */
export async function submitBrokerDecision(brokerId, payload) {
  return apiPost(
    `/broker-onboarding/admin/applications/${brokerId}/decision`,
    payload
  );
}
