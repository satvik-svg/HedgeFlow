const REMOTE_FALLBACK_API = "https://hedgeflow.onrender.com";

function normalizeBase(base) {
  return String(base || "").trim().replace(/\/+$/, "");
}

function buildApiBases() {
  const envBase = normalizeBase(import.meta.env.VITE_API_BASE);
  const isBrowser = typeof window !== "undefined";
  const host = isBrowser ? window.location.hostname : "";
  const isLocalHost = host === "localhost" || host === "127.0.0.1";

  const candidates = [];

  if (envBase) {
    candidates.push(envBase);
  }

  if (isBrowser && !isLocalHost) {
    candidates.push(normalizeBase(window.location.origin));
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

export async function apiFetchJson(path, init) {
  const normalizedPath = endpointPath(path);
  let lastError = "";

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

  throw new Error(lastError || "Unable to reach backend API");
}
