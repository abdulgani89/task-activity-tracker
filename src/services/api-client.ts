import { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface RequestOptions extends RequestInit {
  skipAuthRefresh?: boolean;
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const AUTH_NO_REFRESH_ENDPOINTS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh",
  "/api/auth/logout",
];

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiSuccessResponse<T>> {
  const { skipAuthRefresh = false, headers, ...fetchOptions } = options;

  const requestHeaders = new Headers(headers);
  if (fetchOptions.body && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const executeFetch = () =>
    fetch(endpoint, {
      ...fetchOptions,
      headers: requestHeaders,
      credentials: "include",
    });

  let response = await executeFetch();

  const shouldAttemptRefresh =
    response.status === 401 &&
    !skipAuthRefresh &&
    !AUTH_NO_REFRESH_ENDPOINTS.some((path) => endpoint.startsWith(path));

  if (shouldAttemptRefresh) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      response = await executeFetch();
    }
  }

  let payload: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || !payload.success) {
    const errorPayload = payload as ApiErrorResponse | null;
    throw new ApiClientError(
      errorPayload?.message || "Terjadi kesalahan saat menghubungi server",
      response.status,
      errorPayload?.errors
    );
  }

  return payload;
}
