import { Request, Response } from "express";
import { signin_user } from "../../services/auth/authn.service.js";
import { clearAccessToken, refreshTokens, tokenFromString } from "../../lib/auth/token.js";
import { isEmail } from "../../common/utils/identifier.js";
import { db } from "../../prisma/db.js";
import bcrypt from "bcryptjs";
import { sendOtpEmailService } from "../../lib/email/client.js";
import { send_otp } from "../../services/auth/otp.service.js";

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

export async function requestForgotPassword(req:Request, res:Response) {
    try {
        const {email} = req.body;
        if (!email || !isEmail(email)) {
            return res.status(400).json({message:"Invalid email address"});
        };
        
        const normalizedEmail = email.toLowerCase().trim();
        const user = await db.orm.public.User.whereUnique({email:normalizedEmail}).first();
        if (!user) {
            return res.status(404).json({message:"Invalid email or account does not exists"});
        };

        const sendOtp = await send_otp(email, "password-reset");
        if (!sendOtp.success) {
            return res.status(400).json({message:"Failed to make request. Something went wrong"});
        }

        return res.status(200).json({message:"Request successfull"});
        
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function forgotPasswordUpdate(req:Request, res:Response) {
    try {
        const {email, token, password} = req.body;
        if (!email || !isEmail(email)) {
            return res.status(400).json({message:"Invalid email address"});
        };
        if (!token) {
            return res.status(400).json({message:"Invalid reset token"});
        };
        if (!password) {
            return res.status(400).json({message:"Invalid password entry"});
        };
        
        const normalizedEmail = email.toLowerCase().trim();
        const user = await db.orm.public.User.whereUnique({email:normalizedEmail}).first();
        if (!user) {
            return res.status(404).json({message:"Invalid email or account does not exists"});
        };

        const emailVerification = await db.orm.public.EmailVerification.where({
            email:normalizedEmail,
            token:token
        }).first();
        if (!emailVerification) {
            return {
                success:false,
                message:"Invalid email verification session, please retry",
            }
        }
        if (!emailVerification.verified) {
            return {
                success:false,
                message:"Unverified email verification session",
            }
        };
    
        const passwordHash = await bcrypt.hash(password, 10);
        await db.orm.public.User.whereUnique({id:user.id}).update({
            password:passwordHash
        });
        await db.orm.public.EmailVerification.whereUnique({id:emailVerification.id}).update({
            token:"",
            verified:false,
            otpHash:""
        });

        return res.status(200).json({message:"Request successfull"});
        
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}