import { Request, Response } from "express";
import { AuthorisedUserRequest } from "../../middlewares/user.middleware.js";
import { db } from "../../prisma/db.js";

export async function getWalletData(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;

        const wallet = await db.orm.public.Wallet.upsert({
            create:{
                userId
            },
            update:{},
            conflictOn:{
                userId
            }
        });
        if (!wallet) {
            return res.status(404).json({message:"Failed to resolve user wallet"});
        }

        const walletData = {
            balance: wallet.balance,
            bonus: wallet.bonus,
            referralEarnings: wallet.referralEarnings,
        };

        return res.status(200).json({message:"Success getting user info", wallet:walletData});

    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}