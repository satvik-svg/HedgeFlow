const REMOTE_FALLBACK_API = "https://hedgeflow.onrender.com";

function normalizeBase(base) {
  return String(base || "").trim().replace(/\/+$/, "");
}

function buildApiBases() {
  const envBase = normalizeBase(import.meta.env.VITE_API_BASE);
  const isBrowser = typeof globalThis.window !== "undefined";
  const host = isBrowser ? globalThis.window.location.hostname : "";
  const isLocalHost = host === "localhost" || host === "127.0.0.1";

  const candidates = [];

  if (envBase) {
    candidates.push(envBase);
  }

  if (isBrowser && !isLocalHost) {
    candidates.push(normalizeBase(globalThis.window.location.origin));
  }

  if (isLocalHost) {
    candidates.push("http://localhost:8000");
  }

  candidates.push(REMOTE_FALLBACK_API);

  return [...new Set(candidates.filter(Boolean))];
}

export const API_BASES = buildApiBases();

function endpointPath(path) {
  return String(path || "").startsWith("/") ? path : `/${path}`;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiFetchJson(path, init, options = {}) {
  const retries = Math.max(0, Number(options.retries || 0));
  const retryDelayMs = Math.max(250, Number(options.retryDelayMs || 1500));
  const normalizedPath = endpointPath(path);
  let lastError = "";

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    for (const base of API_BASES) {
      const url = `${base}${normalizedPath}`;
      try {
        const response = await fetch(url, init);
        if (!response.ok) {
          lastError = `HTTP ${response.status} from ${url}`;
          continue;
        }

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
          lastError = `Non-JSON response from ${url}`;
          continue;
        }

        return await response.json();
      } catch (error) {
        lastError = error?.message || `Failed to fetch ${url}`;
      }
    }

    if (attempt < retries) {
      await delay(retryDelayMs);
    }
  }

  throw new Error(lastError || "Unable to reach backend API");
}

export async function waitForBackendReady(options = {}) {
  const timeoutMs = Math.max(10000, Number(options.timeoutMs || 90000));
  const intervalMs = Math.max(1000, Number(options.intervalMs || 3000));
  const startedAt = Date.now();
  let lastError = "";

  while (Date.now() - startedAt <= timeoutMs) {
    try {
      await apiFetchJson("/health", undefined, { retries: 0 });
      return;
    } catch (error) {
      lastError = error?.message || "Backend health check failed";
    }

    await delay(intervalMs);
  }

  throw new Error(lastError || `Backend did not become healthy within ${timeoutMs / 1000}s`);
}
