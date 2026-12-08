import { Request, Response } from "express";
import { signin_user } from "../../services/auth/signin.service";

export async function signin(req:Request, res:Response) {
    try {
        const {username, password} = req.body;
        const session = await signin_user(username, password);
        if (!session.access_token || !session.refresh_token) {
            return res.status(403).json({succes:false, message:session.message});
        }
        return res.status(201).json({sucess:true, session});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}