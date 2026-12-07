import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/authStore";
import { deleteCookie, getCookie, setCookie } from "@/lib/cookies";

type RefreshSubscriber = {
  resolve: (newToken: string) => void;
  reject: (error: unknown) => void;
};

let isRefreshing = false;
let pendingRequest: RefreshSubscriber[] = [];

function subscribeTokenRefresh(callback: RefreshSubscriber) {
  pendingRequest.push(callback);
}

function onRefreshed(newToken: string) {
  pendingRequest.forEach((cb) => cb.resolve(newToken));
  pendingRequest = [];
}

function onRefreshFailed(error: unknown) {
  pendingRequest.forEach((cb) => cb.reject(error));
  pendingRequest = [];
}

async function refreshToken(): Promise<string> {
  const currentRefreshToken = getCookie("refreshToken");
  if (!currentRefreshToken) {
    throw new Error("Refresh token tidak ditemukan, login kembali");
  }

  const res = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refreshToken: currentRefreshToken }),
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Gagal refresh token");
  }

  const data = await res.json();
  setAccessToken(data.accessToken);
  setCookie("accessToken", data.accessToken, 15);
  if (data.refreshToken) {
    setCookie("refreshToken", data.refreshToken, 24 * 60);
  }
  return data.accessToken;
}

async function refreshAndRetry(
  path: string,
  init: RequestInit,
): Promise<Response> {
  if (!isRefreshing) {
    isRefreshing = true;
    try {
      const newToken = await refreshToken();
      isRefreshing = false;
      onRefreshed(newToken);

      return apiFetch(path, init, true);
    } catch (err) {
      isRefreshing = false;
      onRefreshFailed(err);
      clearAccessToken();
      deleteCookie("accessToken");
      deleteCookie("refreshToken");
      throw err;
    }
  }

  return new Promise<Response>((resolve, reject) => {
    subscribeTokenRefresh({
      resolve: () => {
        apiFetch(path, init, true).then(resolve).catch(reject);
      },
      reject,
    });
  });
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  isRetry: boolean = false,
): Promise<Response> {
  let token = getAccessToken();
  if (!token) {
    const cookieToken = getCookie("accessToken");
    if (cookieToken) {
      setAccessToken(cookieToken);
      token = cookieToken;
    }
  }

  if (!token) {
    if (!isRetry && getCookie("refreshToken")) {
      return refreshAndRetry(path, init);
    }
    throw new Error("Token tidak ditemukan, login kembali");
  }

  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (response.status === 401 && !isRetry) {
    return refreshAndRetry(path, init);
  }

  return response;
}
