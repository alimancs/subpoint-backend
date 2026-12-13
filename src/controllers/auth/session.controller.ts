import { Request, Response } from "express";
import { signin_user } from "../../services/auth/authn.service.js";
import { clearAccessToken, refreshTokens } from "../../lib/auth/token.js";

export async function signin(req:Request, res:Response) {
    try {
        const {username, password} = req.body;
        const session = await signin_user(username, password);
        const {access_token, refresh_token} = session;
        if (!access_token || !refresh_token) {
            return res.status(403).json({succes:false, message:session.message});
        }

        res.cookie("access_token", access_token, {
            httpOnly:true,
            secure: process.env.NODE_ENV === 'production', // HTTPS only in production [reference:2]
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // 'none' for cross-site
            path: '/',
            maxAge: 15 * 60 * 1000, // 15 minutes
        });
        res.cookie("refresh_token", refresh_token, {
            httpOnly:true,
            secure: process.env.NODE_ENV === 'production', // HTTPS only in production [reference:2]
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // 'none' for cross-site
            path: '/',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });
        return res.status(200).json({sucess:true, session});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function signout(req:Request, res:Response) {
    try {
        const cookie = req.headers.cookie;
        const cookieObj:Record<string, string> = {};
        cookie?.split("; ").forEach((cookieStr) => {
            const name = cookieStr.split("=")[0];
            const value = cookieStr.split("=")[1];
            cookieObj[name] = value;
        });
        await clearAccessToken(cookieObj["access_token"]);

        return res.status(200).json({sucess:true});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function refresh(req:Request, res:Response) {
    try {
        const cookie = req.headers.cookie;
        const cookieObj:Record<string, string> = {};
        cookie?.split("; ").forEach((cookieStr) => {
            const name = cookieStr.split("=")[0];
            const value = cookieStr.split("=")[1];
            cookieObj[name] = value;
        });
        const old_refresh_token = cookieObj["refresh_token"];
        if (!old_refresh_token) {
            return res.status(401).json({message:"Unauthorised refresh"});
        };

        const newTokens = await refreshTokens(old_refresh_token);
        if (!newTokens) {
            return res.status(401).json({message:"Unauthorised refresh"});
        };

        const {access_token, refresh_token} = newTokens;
        if (!access_token || !refresh_token) {
            return res.status(403).json({succes:false, message:"Failed to refresh access."});
        }
        res.cookie("access_token", access_token, {
            httpOnly:true,
            secure: process.env.NODE_ENV === 'production', // HTTPS only in production [reference:2]
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // 'none' for cross-site
            path: '/',
            maxAge: 15 * 60 * 1000, // 15 minutes
        });
        res.cookie("refresh_token", refresh_token, {
            httpOnly:true,
            secure: process.env.NODE_ENV === 'production', // HTTPS only in production [reference:2]
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // 'none' for cross-site
            path: '/',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });

        console.log("User refresh successfull");

        return res.status(200).json({sucess:true, access_token, refresh_token});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}