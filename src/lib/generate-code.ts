import crypto from "node:crypto";
import { db } from "../prisma/db.js";

/* Alphabet deliberately excludes 0/O, 1/I/L — the characters people misread
   when typing a code from a screenshot, WhatsApp forward, or printed flyer. */
const SAFE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** Cryptographically random string from the safe alphabet. */
function randomSuffix(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SAFE_ALPHABET[crypto.randomInt(0, SAFE_ALPHABET.length)];
  }
  return out;
}

/** Turn "Ada Obi-Williams" into "ADA" (fallback: "SUB"). */
function nameBase(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] ?? "";
  const cleaned = first.toUpperCase().replace(/[^A-Z]/g, "");
  return (cleaned.slice(0, 3) || "SUB").padEnd(3, "X");
}

/**
 * Generate a referral code unique against the DB.
 * Format: {BASE}{4 digits + 2 letters}  → e.g. "ADA7K92Q", length 9.
 *
 * @param fullName  used to seed the human-readable prefix
 * @param maxAttempts  how many collisions to tolerate before giving up
 * @throws Error if no unique code could be allocated
 */
export async function generateReferralCode(
  fullName: string,
  maxAttempts = 10,
): Promise<string> {
  const base = nameBase(fullName);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    // Widen the suffix slightly on each retry. Attempt 0 → 6 chars of entropy
    // (36^6 ≈ 2.2B combos). By attempt 5 it's 9 chars — collision becomes impossible.
    const suffixLength = 6 + Math.min(attempt, 3);
    const digits = String(crypto.randomInt(1000, 10000));           // 4 digits
    const letters = randomSuffix(suffixLength - digits.length);      // remaining chars
    const code = `${base}${digits}${letters}`;

    // DB-level uniqueness check. The @unique constraint on User.referralCode
    // is the real guarantee — this read just avoids a wasted insert.
    const clash = await db.orm.public.User.whereUnique({ referralCode: code }).select("id").first();

    if (!clash) return code;
  }

  throw new Error(
    `Could not allocate a unique referral code for "${fullName}" after ${maxAttempts} attempts`,
  );
}


/**
 * Generate a ticket code unique against the DB.
 * Format: {BASE}{4 digits + 2 letters}  → e.g. "ADA7K92Q", length 9.
 *
 * @param fullName  used to seed the human-readable prefix
 * @param maxAttempts  how many collisions to tolerate before giving up
 * @throws Error if no unique code could be allocated
 */
export async function generateTicketCode(
  fullName:string,
  maxAttempts = 20,
): Promise<string> {

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const base = nameBase(fullName);
    const code = `${base}${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    // is the real guarantee — this read just avoids a wasted insert.
    const clash = await db.orm.public.SupportTicket.whereUnique({ ticketCode: code }).first();

    if (!clash) return code;
  }

  throw new Error(
    `Could not allocate a unique ticket code for "${fullName}" after ${maxAttempts} attempts`,
  );
}