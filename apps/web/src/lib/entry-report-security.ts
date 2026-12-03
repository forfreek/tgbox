import { isIP } from "node:net";
import { entryReportDigest } from "@tgbox/core";

export const REPORT_COOKIE = "__Host-tgsearch_report";
const encoder = new TextEncoder();
const DAY = 86400000;

/** Only deployed on Cloudflare; never fall back to X-Forwarded-For or body-supplied addresses. */
export function reportClientIp(request: Request) {
  if (request.headers.has("CF-Worker")) return null;
  let ip = request.headers.get("CF-Connecting-IP");
  if (!ip || !isIP(ip)) return null;
  // Only prefer the IPv6 companion when Cloudflare actually supplied a pseudo IPv4 address.
  if (isIP(ip) === 4 && Number(ip.split(".")[0]) >= 240) {
    const ipv6 = request.headers.get("CF-Connecting-IPv6");
    if (!ipv6 || isIP(ipv6) !== 6) return null;
    ip = ipv6;
  }
  return isIP(ip) === 6 ? new URL(`http://[${ip}]/`).hostname.slice(1, -1) : ip;
}

async function sessionKey(secret: string, usage: "sign" | "verify") {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage],
  );
}
export async function issueReportSession(secret: string, now: number) {
  const id = [...crypto.getRandomValues(new Uint8Array(32))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const exp = now + DAY;
  const body = btoa(JSON.stringify({ v: 1, id, iat: now, exp }))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  const mac = await entryReportDigest(secret, "report-session", body);
  return { token: `${body}.${mac}`, id, exp };
}
export async function verifyReportSession(
  secret: string,
  token: string,
  now: number,
): Promise<{ id: string; exp: number } | null> {
  if (token.length > 1024 || !/^[A-Za-z0-9_-]+\.[a-f0-9]{64}$/.test(token)) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const signature = Uint8Array.from(mac.match(/../g) ?? [], (s) => Number.parseInt(s, 16));
  if (
    !(await crypto.subtle.verify(
      "HMAC",
      await sessionKey(secret, "verify"),
      signature,
      encoder.encode(`report-session:${body}`),
    ))
  )
    return null;
  try {
    const value: unknown = JSON.parse(atob(body.replaceAll("-", "+").replaceAll("_", "/")));
    if (!value || typeof value !== "object") return null;
    const s = value as Record<string, unknown>;
    return s.v === 1 &&
      typeof s.id === "string" &&
      /^[a-f0-9]{64}$/.test(s.id) &&
      typeof s.iat === "number" &&
      Number.isSafeInteger(s.iat) &&
      s.iat <= now &&
      typeof s.exp === "number" &&
      Number.isSafeInteger(s.exp) &&
      s.exp > now &&
      s.exp - s.iat === DAY
      ? { id: s.id, exp: s.exp }
      : null;
  } catch {
    return null;
  }
}
export function reportCookieToken(request: Request) {
  const values = (request.headers.get("Cookie") ?? "")
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.startsWith(`${REPORT_COOKIE}=`));
  return values.length === 1 ? (values[0]?.slice(REPORT_COOKIE.length + 1) ?? "") : "";
}

/** Enforces size while streaming, including missing or falsified Content-Length. */
export async function readReportJson(request: Request): Promise<unknown> {
  const length = request.headers.get("Content-Length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > 8192))
    throw new Error("body_size");
  if (!request.body) throw new Error("invalid_json");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        throw new Error("body_size");
      }
      chunks.push(part.value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}
