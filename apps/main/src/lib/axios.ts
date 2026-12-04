/// <reference types="vite/client" />
import axios, { AxiosHeaders, type AxiosError } from "axios";
import {
  BETA_ACCESS_REQUIRED,
  BETA_FINANCIAL_RESTRICTED,
  clearBetaSession,
  getBetaSession,
} from "../utils/betaSession";

export const apiBaseURL = import.meta.env?.VITE_API_BASE_URL?.trim()
  || (typeof window === "undefined" ? "http://test.invalid" : undefined);

export const api = axios.create({
  baseURL: apiBaseURL || undefined,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

const parseRetryAfterSeconds = (value: unknown): number | undefined => {
  if (typeof value !== "string" || !value.trim()) return undefined;

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.ceil(seconds);
  }

  const retryAt = Date.parse(value);
  if (!Number.isFinite(retryAt)) return undefined;
  return Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
};

const publicAuthPath =
  /\/auth\/(?:login|signup\/email|signup\/verify-token|password\/|beta\/access\/)/;

const isTrustedApiRequest = (url: string): boolean => {
  if (!apiBaseURL) return false;
  const base = new URL(apiBaseURL, typeof window === "undefined" ? "http://test.invalid" : window.location.href);
  const target = new URL(url, base);
  const basePath = `${base.pathname.replace(/\/+$/, "")}/`;
  return target.origin === base.origin &&
    (target.pathname === base.pathname.replace(/\/+$/, "") || target.pathname.startsWith(basePath));
};

// Request interceptor - Add auth token to every request
api.interceptors.request.use(
  (config) => {
    if (!apiBaseURL) {
      console.error("[api] Request blocked: VITE_API_BASE_URL is not configured.");
      return Promise.reject({
        message: "VITE_API_BASE_URL is not configured.",
        status: 0,
      });
    }

    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      config.headers.delete("Content-Type");
    }

    const requestUrl = config.url || "";
    config.headers.delete("X-Beta-Session");
    if (isTrustedApiRequest(api.getUri(config)) && typeof sessionStorage !== "undefined") {
      const betaSession = getBetaSession();
      if (betaSession) config.headers.set("X-Beta-Session", betaSession);
    }

    if (publicAuthPath.test(requestUrl)) {
      return config;
    }

    if (config.headers.has("Authorization")) {
      return config;
    }

    const token = localStorage.getItem("auth-token");
    const expiresAt = localStorage.getItem("auth-token-expires-at");
    if (token && expiresAt && Date.parse(expiresAt) <= Date.now()) {
      localStorage.removeItem("auth-token");
      localStorage.removeItem("auth-token-expires-at");
      window.dispatchEvent(new Event("auth:session-expired"));
      return Promise.reject({ message: "Your session has expired.", status: 401 });
    }

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; detail?: string; error?: string; code?: string }>) => {
    const status = error.response?.status;
    const authorization = AxiosHeaders.from(error.config?.headers).get("Authorization");
    const responseHeaders = error.response?.headers;
    const retryAfter =
      responseHeaders instanceof AxiosHeaders
        ? responseHeaders.get("Retry-After")
        : responseHeaders?.["retry-after"] ??
          responseHeaders?.["Retry-After"];

    if (status === 401 && authorization) {
      localStorage.removeItem("auth-token");
      localStorage.removeItem("auth-token-expires-at");
      window.dispatchEvent(new Event("auth:session-expired"));
    }

    if (status === 403 && typeof window !== "undefined" && error.config &&
        isTrustedApiRequest(api.getUri(error.config))) {
      const code = error.response?.data?.code;
      const requestSession = AxiosHeaders.from(error.config?.headers).get("X-Beta-Session");
      if (code === "beta_access_required" &&
          typeof sessionStorage !== "undefined" &&
          (requestSession || null) === getBetaSession()) {
        clearBetaSession();
        window.dispatchEvent(new Event(BETA_ACCESS_REQUIRED));
      } else if (code === "beta_financial_restricted") {
        window.dispatchEvent(new Event(BETA_FINANCIAL_RESTRICTED));
      }
    }

    return Promise.reject({
      message: error.response?.data?.message ||
        error.response?.data?.detail ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong.",
      status,
      data: error.response?.data,
      retryAfterSeconds: parseRetryAfterSeconds(retryAfter),
    });
  },
);
