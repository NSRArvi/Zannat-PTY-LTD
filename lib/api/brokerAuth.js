import {
  apiGet,
  apiPatch,
  apiPost,
  clearAuthSession,
  setAuthSession,
} from "./client";

/**
 * Register a new broker account.
 * POST /api/v1/broker/register
 * @param {Object} payload
 * @param {string} payload.fullName
 * @param {string} payload.email
 * @param {string} payload.password
 * @param {string} payload.phone
 * @param {string} [payload.countryCode]
 * @param {number} [payload.countryId]
 * @param {boolean} [payload.termsAccepted]
 */
export async function registerBroker(payload) {
  return apiPost("/broker/register", payload, { auth: false });
}

/**
 * Confirm broker email using verification token.
 * GET /api/v1/broker/confirm-email?token=...
 * @param {string} token
 */
export async function confirmBrokerEmail(token) {
  return apiGet("/broker/confirm-email", {
    params: { token },
    auth: false,
  });
}

/**
 * Resend confirmation email to a registered broker.
 * POST /api/v1/broker/resend-confirmation-email
 * @param {string} email
 */
export async function resendBrokerConfirmationEmail(email) {
  return apiPost(
    "/broker/resend-confirmation-email",
    { email },
    { auth: false }
  );
}

/**
 * Login a broker and persist session token & profile.
 * POST /api/v1/broker/login
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 */
export async function loginBroker({ email, password }) {
  const response = await apiPost(
    "/broker/login",
    { email, password },
    { auth: false }
  );

  const token = response?.data?.token;
  const broker = response?.data?.broker;

  if (token) {
    setAuthSession({
      token,
      role: "admin",
      user: broker,
      email: broker?.email || email,
      permissions: broker?.permissions || [],
    });
  }

  return response;
}

/**
 * Logout broker and clear local session.
 */
export function logoutBroker() {
  clearAuthSession();
}

/**
 * Update broker profile details.
 * PATCH /api/v1/broker/update/{id}
 * @param {number|string} id
 * @param {Object} payload
 * @param {string} [payload.fullName]
 * @param {string} [payload.countryCode]
 * @param {number} [payload.countryId]
 * @param {string} [payload.phone]
 */
export async function updateBroker(id, payload) {
  return apiPatch(`/broker/update/${id}`, payload);
}

/**
 * Change authenticated broker's password.
 * PATCH /api/v1/broker/change-password
 * @param {Object} payload
 * @param {string} payload.oldPassword
 * @param {string} payload.newPassword
 * @param {string} payload.email
 */
export async function changeBrokerPassword(payload) {
  return apiPatch("/broker/change-password", payload);
}

/**
 * Request a password reset link for a broker account.
 * POST /api/v1/broker/forgot-password
 * @param {string} email
 */
export async function forgotBrokerPassword(email) {
  return apiPost("/broker/forgot-password", { email }, { auth: false });
}

/**
 * Verify a password reset token.
 * GET /api/v1/broker/reset-password/verify?token=...
 * @param {string} token
 */
export async function verifyBrokerResetToken(token) {
  return apiGet("/broker/reset-password/verify", {
    params: { token },
    auth: false,
  });
}

/**
 * Reset broker password using a valid reset token.
 * POST /api/v1/broker/reset-password
 * @param {Object} payload
 * @param {string} payload.token
 * @param {string} payload.newPassword
 * @param {string} payload.confirmPassword
 */
export async function resetBrokerPassword(payload) {
  return apiPost("/broker/reset-password", payload, { auth: false });
}
