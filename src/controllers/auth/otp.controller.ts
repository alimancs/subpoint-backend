import { Request, Response } from "express";
import { send_otp, verify_otp } from "../../services/auth/otp.service.js";

export async function sendSignupOtp(req:Request, res:Response) {
    try {
        const {email} = req.body;
        const send = await send_otp(email, "signup", false);
        if (!send.success) {
            return res.status(400).json(send);
        }
        return res.status(200).json({sucess:true, message:"OTP sent"});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function verifyOtp(req:Request, res:Response) {
    try {
        const {email, otp} = req.body;
        const verification = await verify_otp(email, otp);
        if (!verification.success) {
            return res.status(400).json(verification);
        }
        return res.status(200).json(verification);
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}