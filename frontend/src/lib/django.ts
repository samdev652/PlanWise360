import { cookies } from "next/headers";

const DJANGO_API_URL = process.env.DJANGO_API_URL || "http://127.0.0.1:8000/api/v1";

function decodeJwtPayload(token: string): { exp?: number } | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
    const json = typeof atob === "function"
      ? atob(padded)
      : Buffer.from(padded, "base64").toString("utf8");

    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isTokenExpired(token: string, skewSeconds = 60) {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return false;

  return payload.exp <= Math.floor(Date.now() / 1000) + skewSeconds;
}

function unauthorizedResponse() {
  return new Response(JSON.stringify({ status: "error", message: "Unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}

async function refreshAccessToken(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  const refreshToken = cookieStore.get("refreshToken")?.value;
  if (!refreshToken) {
    return null;
  }

  const refreshRes = await fetch(`${DJANGO_API_URL}/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: refreshToken }),
  });

  if (!refreshRes.ok) {
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");
    return null;
  }

  const refreshData = await refreshRes.json();
  const newAccessToken = refreshData.data?.access || refreshData.access;
  const newRefreshToken = refreshData.data?.refresh || refreshData.refresh;

  if (!newAccessToken) {
    return null;
  }

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  cookieStore.set("accessToken", newAccessToken, cookieOptions);
  if (newRefreshToken) {
    cookieStore.set("refreshToken", newRefreshToken, cookieOptions);
  }

  return newAccessToken;
}

export async function fetchFromDjango(endpoint: string, options: RequestInit = {}) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("accessToken")?.value;

  const headers = new Headers(options.headers);
  const isFormDataBody = options.body instanceof FormData;
  if (!isFormDataBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!accessToken || isTokenExpired(accessToken)) {
    accessToken = await refreshAccessToken(cookieStore);
  }

  if (!accessToken) {
    return unauthorizedResponse();
  }

  headers.set("Authorization", `Bearer ${accessToken}`);

  const url = `${DJANGO_API_URL}${endpoint}`;
  
  let res = await fetch(url, { ...options, headers });

  // If unauthorized, attempt to refresh the token
  if (res.status === 401 && cookieStore.get("refreshToken")?.value) {
    const refreshedAccessToken = await refreshAccessToken(cookieStore);
    if (!refreshedAccessToken) {
      return unauthorizedResponse();
    }

    headers.set("Authorization", `Bearer ${refreshedAccessToken}`);
    res = await fetch(url, { ...options, headers });
  }

  return res;
}
