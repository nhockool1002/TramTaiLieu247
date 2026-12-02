import "server-only";
import { createHash, createHmac, randomUUID } from "node:crypto";

const BASE_URL = process.env.TRAM_API_BASE_URL ?? "";
const PREFIX = process.env.TRAM_API_PREFIX ?? "";
const APP_ID = process.env.TRAM_APP_ID ?? "";
const APP_SECRET = process.env.TRAM_APP_SECRET ?? "";
const APP_VERSION = process.env.TRAM_APP_VERSION ?? "1.0.0";

export class TramApiError extends Error {
  code: string;
  status: number;
  requestId?: string;

  constructor(status: number, code: string, message: string, requestId?: string) {
    super(message);
    this.name = "TramApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

function sortedQueryString(query?: Record<string, string | number | undefined>) {
  if (!query) return "";
  const entries = Object.entries(query).filter(([, v]) => v !== undefined) as [string, string | number][];
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  // Must percent-encode here (not just leave it to fetch()'s URL parser) —
  // the signature is computed over this exact string, and it has to match
  // the bytes that actually go over the wire. Any value with a space or
  // non-ASCII character (Vietnamese category names, search text) would
  // otherwise be signed unencoded but transmitted encoded, breaking the
  // signature on the backend's end.
  return entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join("&");
}

function sign(method: string, path: string, query: string, timestamp: string, nonce: string, bodyRaw: string) {
  const bodySha256Hex = createHash("sha256").update(bodyRaw).digest("hex");
  const canonical = [method, path, query, timestamp, nonce, bodySha256Hex].join("\n");
  return createHmac("sha256", APP_SECRET).update(canonical).digest("hex");
}

interface CallOptions {
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  accessToken?: string;
}

interface TramEnvelope<T> {
  success: boolean;
  code: string;
  message: string;
  request_id?: string;
  data?: T;
}

export async function callTramApi<T = unknown>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  options: CallOptions = {}
): Promise<T> {
  if (!BASE_URL || !APP_ID || !APP_SECRET) {
    throw new TramApiError(500, "CONFIG_MISSING", "Thiếu cấu hình kết nối backend (TRAM_API_* env vars).");
  }

  const fullPath = `${PREFIX}${path}`;
  const query = sortedQueryString(options.query);
  const bodyRaw = options.body !== undefined ? JSON.stringify(options.body) : "";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = randomUUID();
  const signature = sign(method, fullPath, query, timestamp, nonce, bodyRaw);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-App-ID": APP_ID,
    "X-Timestamp": timestamp,
    "X-Nonce": nonce,
    "X-Signature": signature,
    "X-Platform": "web",
    "X-App-Version": APP_VERSION,
  };
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  const url = `${BASE_URL}${fullPath}${query ? `?${query}` : ""}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: bodyRaw || undefined,
      cache: "no-store",
    });
  } catch {
    throw new TramApiError(503, "NETWORK_ERROR", "Không kết nối được tới máy chủ. Thử lại sau.");
  }

  let json: TramEnvelope<T> | null = null;
  try {
    json = (await res.json()) as TramEnvelope<T>;
  } catch {
    // no JSON body
  }

  if (!res.ok || !json?.success) {
    const code = json?.code ?? `HTTP_${res.status}`;
    const message = json?.message ?? "Đã xảy ra lỗi khi gọi máy chủ.";
    throw new TramApiError(res.status, code, message, json?.request_id);
  }

  return json.data as T;
}
