import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db } from "../prisma/db.js";

export interface AuthorisedUserRequest extends Request {
    user:{
        userId:string,
        sessionId:string,
    }
}

export async function authorizeUser(req: Request, res: Response, next: NextFunction) {
    try {
        const cookie = req.headers.cookie;
        const cookieObj:Record<string, string> = {};
        cookie?.split("; ").forEach((cookieStr) => {
            const name = cookieStr.split("=")[0];
            const value = cookieStr.split("=")[1];
            cookieObj[name] = value;
        });
        const access_token = cookieObj["access_token"];

        if (!access_token) {
            console.log("token error")
            return res.status(401).json({ message: "Token missing or invalid", error: "Unauthorized" });
        }

        // Verify token
        const access_secret = process.env.ACCESS_TOKEN_SECRET!;
        const decoded = jwt.verify(access_token, access_secret);


        // Guard: if decoded is a string (shouldn't happen with object‑signed tokens), reject
        if (typeof decoded === 'string') {
            return res.status(401).json({ message: "Invalid token format", error: "Unauthorized" });
        }

        const { sub: userId, sessionId } = decoded;

        if (!userId || typeof userId !== 'string') {
            return res.status(401).json({ message: "Missing or invalid user ID in token", error: "Unauthorized" });
        }

        if (!sessionId || typeof sessionId !== 'string') {
            return res.status(401).json({ message: "Missing or invalid session ID in token", error: "Unauthorized" });
        };

        const sessionRecord = await db.orm.public.Session.where({
            id:sessionId,
            isActive:true
        }).include("user").first();

        if (
            !sessionRecord ||
            sessionRecord.expiresAt < new Date() ||
            sessionRecord.user.status !== "ACTIVE"
        ) {
            return res.status(401).json({ message: "Missing, expired or unauthorised user session", error: "Unauthorized" });
        };

        // Attach user info to request object
        (req as AuthorisedUserRequest).user = { userId, sessionId };

        // Continue to the route handler
        next();
    } catch (err: any) {
        console.error("Authorization failed:", err?.message || err);
        return res.status(401).json({ message: "Invalid or expired token", error: "Unauthorized" });
    }
}