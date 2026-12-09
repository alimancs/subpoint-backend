import { Request, Response } from "express";
import { create_user } from "../../services/auth/authn.service.js";
import { set_user_transaction_pin } from "../../services/auth/transaction.service.js";

export async function signup(req:Request, res:Response) {
    try {
        const data = req.body;
        const creation = await create_user(data);
        if (!creation.success) {
            return res.status(400).json(creation);
        }
        return res.status(201).json(creation);
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function signupSetTransactionPin(req:Request, res:Response) {
    try {
        const {token, email, pin} = req.body;
        const set = await set_user_transaction_pin(token, email, pin);
        if (!set.success) {
            return res.status(400).json(set);
        }
        return res.status(201).json(set);
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}