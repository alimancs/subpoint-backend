import { Request, Response } from "express";
import { signin_user } from "../../services/auth/authn.service.js";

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
            path: '/api/v1/auth/refresh',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });
        return res.status(200).json({sucess:true, session});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}