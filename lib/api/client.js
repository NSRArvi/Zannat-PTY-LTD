   const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export function getApiOrigin() {
  return API_BASE_URL.replace(/\/api\/v1\/?$/, "");
}

export function resolveAssetUrl(rawPath) {
  if (!rawPath) return null;
  if (/^(https?:|blob:|data:)/i.test(rawPath)) return rawPath;
  const origin = getApiOrigin();
  return `${origin}${rawPath.startsWith("/") ? rawPath : `/${rawPath}`}`;
}

const STORAGE_KEYS = {
  TOKEN: "auth_token",
  ROLE: "user_role",
  USER: "auth_user",
  EMAIL: "user_email",
  PERMISSIONS: "user_permissions",
};

export class ApiError extends Error {
  constructor(message, { status = 500, data = null, errors = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.errors = errors;
  }
}

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  } catch {
    return null;
  }
}

export function getAuthRole() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(STORAGE_KEYS.ROLE);
  } catch {
    return null;
  }
}

export function getAuthUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getAuthPermissions() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PERMISSIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function hasPermission(permission) {
  if (!permission) return true;
  const permissions = getAuthPermissions();
  return Array.isArray(permissions) && permissions.includes(permission);
}

export function setAuthSession({
  token,
  role,
  user,
  email,
  permissions = [],
}) {
  if (typeof window === "undefined") return;
  try {
    if (token) localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    if (role) localStorage.setItem(STORAGE_KEYS.ROLE, role);
    if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    if (email || user?.email) {
      localStorage.setItem(STORAGE_KEYS.EMAIL, email || user.email);
    }
    if (Array.isArray(permissions)) {
      localStorage.setItem(
        STORAGE_KEYS.PERMISSIONS,
        JSON.stringify(permissions)
      );
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  try {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(endpoint, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    params,
    auth = true,
    ...rest
  } = options;

  let url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  if (params && typeof params === "object") {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `${url.includes("?") ? "&" : "?"}${queryString}`;
    }
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...headers,
  };

  if (auth) {
    const token = getAuthToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    method,
    headers: requestHeaders,
    body: body
      ? isFormData
        ? body
        : typeof body === "string"
        ? body
        : JSON.stringify(body)
      : undefined,
    ...rest,
  });

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "");
    data = text ? { message: text } : null;
  }

  if (!response.ok || (data && data.success === false)) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, {
      status: response.status,
      data,
      errors: data?.errors || null,
    });
  }

  return data;
}

export const apiGet = (endpoint, options = {}) =>
  apiRequest(endpoint, { ...options, method: "GET" });

export const apiPost = (endpoint, body, options = {}) =>
  apiRequest(endpoint, { ...options, method: "POST", body });

export const apiPatch = (endpoint, body, options = {}) =>
  apiRequest(endpoint, { ...options, method: "PATCH", body });

export const apiPut = (endpoint, body, options = {}) =>
  apiRequest(endpoint, { ...options, method: "PUT", body });

export const apiDelete = (endpoint, options = {}) =>
  apiRequest(endpoint, { ...options, method: "DELETE" });
