/**
 * Web-standard crypto & timezone utilities for Cloudflare Workers runtime.
 * Uses zero Node-only APIs.
 */

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function randomCode(length = 8): string {
  const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function randomSecretToken(bytesLen = 24): string {
  const bytes = new Uint8Array(bytesLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const PASSCODE_ADJECTIVES = [
  "snowy",
  "cozy",
  "golden",
  "starry",
  "velvet",
  "frosted",
  "festive",
  "sparkly",
  "winter",
  "merry",
];

const PASSCODE_NOUNS = [
  "star",
  "bell",
  "pine",
  "cocoa",
  "ribbon",
  "sleigh",
  "candle",
  "castle",
  "wish",
  "gift",
];

export function generateFriendlyPasscode(): string {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const adj = PASSCODE_ADJECTIVES[bytes[0] % PASSCODE_ADJECTIVES.length];
  const noun = PASSCODE_NOUNS[bytes[1] % PASSCODE_NOUNS.length];
  const num = 10 + (bytes[2] % 90);
  return `${adj}-${noun}-${num}`;
}

/**
 * Returns today's YYYY-MM-DD date string in the given IANA timezone.
 * Falls back safely to UTC if the timezone identifier is invalid.
 */
export function getTodayInTimezone(timezone: string): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function isDoorUnlocked(unlockDate: string, timezone: string): boolean {
  const today = getTodayInTimezone(timezone);
  return today >= unlockDate;
}

export function addDaysToIsoDate(isoDate: string, offsetDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
}

export function sanitizePlainText(input: string, maxLen: number): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}
