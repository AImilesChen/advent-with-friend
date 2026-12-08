import { env } from "cloudflare:workers";
export { CATALOG, WRAP_COSTS, getProductById, type CatalogProduct } from "@/lib/catalog";

export function getRuntimeSecret(name: string): string | undefined {
  const e = env as unknown as Record<string, unknown>;
  const val = e[name];
  return typeof val === "string" && val.trim().length > 0 ? val.trim() : undefined;
}

/**
 * Signed HttpOnly cookie session for passwordless buyer identity (PRD 7.6 & 9.8).
 * Never stores payment credentials or external access tokens.
 */
export const BUYER_COOKIE_NAME = "awf_buyer_session";

function base64UrlEncode(bytes: Uint8Array): string {
  let str = "";
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacSha256(secret: string, message: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return new Uint8Array(sig);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function signBuyerSession(buyerId: string, email: string): Promise<string> {
  const secret = getRuntimeSecret("SESSION_SECRET") || "dev-ephemeral-session-key";
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14; // 14 days
  const payload = base64UrlEncode(
    new TextEncoder().encode(JSON.stringify({ buyerId, email, exp }))
  );
  const sig = base64UrlEncode(await hmacSha256(secret, payload));
  return `${payload}.${sig}`;
}

export async function verifyBuyerSessionFromRequest(
  request: Request
): Promise<{ buyerId: string; email: string } | null> {
  const cookieHeader = request.headers.get("cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${BUYER_COOKIE_NAME}=`));
  if (!match) return null;

  const raw = decodeURIComponent(match.slice(BUYER_COOKIE_NAME.length + 1));
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;

  const secret = getRuntimeSecret("SESSION_SECRET") || "dev-ephemeral-session-key";
  const expectedSig = base64UrlEncode(await hmacSha256(secret, payload));
  if (!constantTimeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload))) as {
      buyerId?: string;
      email?: string;
      exp?: number;
    };
    if (!parsed.buyerId || !parsed.email || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { buyerId: parsed.buyerId, email: parsed.email };
  } catch {
    return null;
  }
}

export function buildBuyerCookieHeader(token: string): string {
  return `${BUYER_COOKIE_NAME}=${encodeURIComponent(
    token
  )}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1209600`;
}

/**
 * Verifies Stripe Webhook `stripe-signature` header using raw request text + Web Crypto HMAC-SHA256.
 * Strictly obeys Stage 07 Webhook Rule #2 (never parse JSON before signature verification).
 */
export async function verifyStripeWebhookSignature(
  rawBody: string,
  sigHeader: string | null,
  webhookSecret: string
): Promise<boolean> {
  if (!sigHeader) return false;
  const parts = Object.fromEntries(
    sigHeader.split(",").map((kv) => {
      const idx = kv.indexOf("=");
      return idx === -1 ? [kv, ""] : [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()];
    })
  );
  const timestamp = parts["t"];
  const v1 = parts["v1"];
  if (!timestamp || !v1) return false;

  // Reject replay older than 5 minutes
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || Math.abs(Math.floor(Date.now() / 1000) - tsNum) > 300) {
    return false;
  }

  const digest = await hmacSha256(webhookSecret, `${timestamp}.${rawBody}`);
  const expectedHex = Array.from(digest)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return constantTimeEqual(expectedHex, v1);
}
