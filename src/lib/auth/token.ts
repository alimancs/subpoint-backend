import jwt from "jsonwebtoken";
import crypto from "crypto";
import { db } from "../../prisma/db.js";

// Generate strong secrets (store in env variables)
const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET;

export function generateSessionTokens(userId:string, sessionId:string, fullName:string, email:string) {
    const access_token = jwt.sign(
        { 
            sub: userId,
            sessionId,
            tokenType: 'access',
            fullName,
            email
        },
        ACCESS_SECRET!,
        { 
            expiresIn: '15m',      // short-lived
            issuer: 'subpoint',
            audience: 'api.subpoint.com.ng',
            jwtid: crypto.randomUUID() // unique token ID (jti)
        }
    );

    const refresh_token = jwt.sign(
        { 
            sub: userId,
            sessionId,            // bound to same session
            tokenType: 'refresh',  // to distinguish
        },
        REFRESH_SECRET!,
        { 
            expiresIn: '7d',      // longer lifetime
            issuer: 'subpoint',
            audience: 'api.subpoint.com.ng',
            jwtid: crypto.randomUUID()
        }
    );

    return { access_token, refresh_token };
};

export async function verifyAccessToken(token:string):Promise<{userId:string, sessionId:string} | null> {
    const access_secret = ACCESS_SECRET!;
    const decoded = jwt.verify(token, access_secret);

    // Guard: if decoded is a string (shouldn't happen with object‑signed tokens), reject
    if (typeof decoded === 'string') {
        return null;
    }

    const { sub: userId, sessionId, exp } = decoded;

    if (!userId || typeof userId !== 'string') {
        return null;
    }

    if (!sessionId || typeof sessionId !== 'string') {
        return null;
    };

    const sessionRecord = await db.orm.public.Session.where({id:sessionId, userId})
    .include('user')
    .first();

    if (
        !sessionRecord ||
        sessionRecord.expiresAt < new Date() ||
        sessionRecord.user.status !== "ACTIVE"
    ) {
        return null;
    };

    return {userId, sessionId};
}

export async function clearAccessToken(token:string) {
    const access_secret = ACCESS_SECRET!;
    const decoded = jwt.verify(token, access_secret);

    // Guard: if decoded is a string (shouldn't happen with object‑signed tokens), reject
    if (typeof decoded === 'string') {
        console.log("Invalid access token, failed to clear access");
        return;
    }

    const { sub: userId, sessionId } = decoded;

    if (!userId || typeof userId !== 'string') {
        console.log("Invalid access token, failed to clear access");
        return;
    }

    if (!sessionId || typeof sessionId !== 'string') {
        console.log("Invalid access token, failed to clear access");
        return;
    };

    await db.orm.public.Session.where({id:sessionId, userId})
    .delete();
    console.log(`User: ${userId}, session: ${sessionId} ----> Session cleared`);
}


export async function refreshTokens(token:string):Promise<{refresh_token:string, access_token:string} | null> {
    const refresh_secret = REFRESH_SECRET!;
    const decoded = jwt.verify(token, refresh_secret);

    // Guard: if decoded is a string (shouldn't happen with object‑signed tokens), reject
    if (typeof decoded === 'string') {
        return null;
    }

    const { sub: userId, sessionId } = decoded;

    if (!userId || typeof userId !== 'string') {
        return null;
    }

    if (!sessionId || typeof sessionId !== 'string') {
        return null;
    };

    const sessionRecord = await db.orm.public.Session.where({id:sessionId, userId})
    .include('user')
    .first();

    if (
        !sessionRecord ||
        sessionRecord.expiresAt < new Date() ||
        sessionRecord.user.status !== "ACTIVE"
    ) {
        return null;
    };
    const {access_token, refresh_token} = generateSessionTokens(userId, sessionId, sessionRecord.user.fullName, sessionRecord.user.email);

    return {access_token, refresh_token};
}



/** Deterministic token derived from a string. Same input → same token, always. */
export function tokenFromString(input: string): string {
  return crypto
    .createHash("sha256")
    .update(input.trim().toLowerCase())
    .digest("hex");
}