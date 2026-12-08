export type Identifier =
  | { type: "email"; value: string }
  | { type: "phone"; value: string } // always normalized to E.164, e.g. +2348031234567
  | { type: "invalid"; value: string };

// Deliberately simple. Full RFC 5322 is a trap — this catches 99.9% of typos
// without rejecting valid addresses. Confirm by sending a verification email.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalize a Nigerian phone number to E.164 (+234...).
 * Accepts: 08031234567, 8031234567, 2348031234567, +2348031234567,
 * with optional spaces, dashes, or parentheses.
 * Returns null if the input cannot be a valid Nigerian mobile number.
 */
export function normalizeNigerianPhone(raw: string): string | null {
  // Strip everything except digits and a leading +
  const hasPlus = raw.trim().startsWith("+");
  const digits = raw.replace(/\D/g, "");

  let local: string | null = null;

  if (hasPlus && digits.startsWith("234") && digits.length === 13) {
    local = digits.slice(3); // +234XXXXXXXXXX -> XXXXXXXXXX (10 digits)
  } else if (!hasPlus && digits.startsWith("234") && digits.length === 13) {
    local = digits.slice(3); // 234XXXXXXXXXX
  } else if (digits.startsWith("0") && digits.length === 11) {
    local = digits.slice(1); // 0XXXXXXXXXX
  } else if (digits.length === 10) {
    local = digits; // XXXXXXXXXX
  }

  if (!local) return null;

  // Nigerian mobile numbers start with 7, 8, or 9 (after the leading 0).
  // This covers MTN, Airtel, Glo, and 9mobile without hard-coding prefixes —
  // new prefixes (e.g. 0916) get accepted automatically.
  if (!/^[789]\d{9}$/.test(local)) return null;

  return `+234${local}`;
}

/**
 * Classify user input as an email, a phone number, or invalid.
 *
 * @example
 *   parseIdentifier("ada@example.com")   // { type: "email", value: "ada@example.com" }
 *   parseIdentifier("0803 123 4567")     // { type: "phone", value: "+2348031234567" }
 *   parseIdentifier("+234-803-123-4567") // { type: "phone", value: "+2348031234567" }
 *   parseIdentifier("hello")             // { type: "invalid", value: "hello" }
 */
export function parseIdentifier(input: string): Identifier {
  const trimmed = input.trim();

  if (!trimmed) return { type: "invalid", value: input };

  // Presence of "@" is a strong signal; try email first so we don't
  // misclassify "user@phone.com" as a phone if someone does something odd.
  if (trimmed.includes("@")) {
    return EMAIL_RE.test(trimmed)
      ? { type: "email", value: trimmed.toLowerCase() }
      : { type: "invalid", value: input };
  }

  const phone = normalizeNigerianPhone(trimmed);
  if (phone) return { type: "phone", value: phone };

  return { type: "invalid", value: input };
}

/** Convenience predicate — use when you only need a yes/no. */
export function isEmail(s: string): boolean {
  return parseIdentifier(s).type === "email";
}

export function isPhone(s: string): boolean {
  return parseIdentifier(s).type === "phone";
}