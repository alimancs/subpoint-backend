import { Request, Response } from "express";
import { create_user } from "../../services/auth/authn.service";

export async function signup(req:Request, res:Response) {
    try {
        const data = req.body;
        const creation = await create_user(data);
        return res.status(201).json(creation);
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}