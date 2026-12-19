import { Request, Response } from "express";
import { AuthorisedUserRequest } from "../../middlewares/user.middleware.js";
import { db } from "../../prisma/db.js";
import { send_otp } from "../../services/auth/otp.service.js";
import bcrypt from "bcryptjs";

export async function getMe(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;
        if (!userId) {
            return res.status(401).json({message:"Unauthorised request"});
        }

        const user = await db.orm.public.User.whereUnique({id:userId}).first();
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        }

        const me = {
            id:user.id,
            email:user.email,
            fullName:user.fullName,
            phone:user.phone,
            avatarUrl:undefined,
            marketingOptIn:user.marketingOptIn,
            memberSince:user.createdAt,
            emailVerified:user.emailVerified
        };

        return res.status(200).json({message:"Success getting user info", me});

    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function updateMe(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;
        const update = req.body;

        const user = await db.orm.public.User.whereUnique({id:userId}).update(update);
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        }

        const me = {
            email:user.email,
            fullName:user.fullName,
            phone:user.phone,
            marketingOptIn:user.marketingOptIn,
            memberSince:user.createdAt,
            emailVerified:user.emailVerified
        };

        return res.status(200).json({message:"Success updating user info", me});

    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}


export async function requestAccountDelete(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;

        const user = await db.orm.public.User.whereUnique({id:userId}).select("email").first();
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        }

        const send = await send_otp(user.email, "delete-account");
        if (!send.success) {
            return res.status(400).json(send);
        }
        return res.status(200).json({sucess:true, message:"OTP sent"});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}


export async function accountDelete(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;
        const {token} = req.body;

        const user = await db.orm.public.User.whereUnique({id:userId}).first();
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        };

        const verification = await db.orm.public.EmailVerification.where({token, email:user.email}).select("verified").first();
        if (!verification) {
            return res.status(400).json({message:"Unable to resolve request verification"});
        }
        if (!verification.verified) {
            return res.status(400).json({message:"Unverified delete request"});
        };

        await db.orm.public.User.whereUnique({id:userId}).update({
            email:`${user.id}@deleted.subpoint`,
            fullName:"deleted user",
            phone:`${user.id}_deleted`,
            status:"DELETED"
        });
        await db.orm.public.Session.where({userId}).deleteAll();
        
        return res.status(200).json({sucess:true, message:"User deleted successfully"});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function updateAccounPassword(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;
        const {current, next} = req.body;

        if (!current) {
            return res.status(400).json({message:"Invalid current password"});
        };
        if (!next) {
            return res.status(400).json({message:"Invalid new password"});
        };

        const user = await db.orm.public.User.whereUnique({id:userId}).first();
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        };
        
        const hashedPassword = user.password;
        const isPasswordMatch = await bcrypt.compare(current, hashedPassword);
        if (!isPasswordMatch) {
            return res.status(400).json({message:"Incorrect current password"});
        };

        const newPasswordHash = await bcrypt.hash(next, 10);

        await db.orm.public.User.whereUnique({id:userId}).update({
            password:newPasswordHash
        });
        
        return res.status(200).json({sucess:true, message:"User password updated successfully"});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function updateAccounPin(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;
        const {current, next} = req.body;

        if (!current) {
            return res.status(400).json({message:"Invalid current pin"});
        };
        if (!next) {
            return res.status(400).json({message:"Invalid new pin"});
        };

        const user = await db.orm.public.User.whereUnique({id:userId}).first();
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        };
        
        const hashedPin = user.transactionPin;
        if (hashedPin) {
            const isPinMatch = await bcrypt.compare(current, hashedPin);
            if (!isPinMatch) {
                return res.status(400).json({message:"Incorrect current pin"});
            };
        }

        const newPinHash = await bcrypt.hash(next, 10);

        await db.orm.public.User.whereUnique({id:userId}).update({
            transactionPin:newPinHash
        });
        
        return res.status(200).json({sucess:true, message:"User pin updated successfully"});
    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function getDashboardData(req:Request, res:Response) {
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

        const transactions = await db.orm.public.Transaction.where({userId}).limit(5).all();
        const formattedTransactions = transactions.map((t) => {
            return {
                id: t.id,
                reference: t.reference,
                destination: t.destination,
                type:t.type,
                description: t.description,
                date: t.createdAt,
                status: t.status.toLowerCase(),
                amount: t.amount
            }
        });

        const virtualAccounts = await db.orm.public.VirtualAccount.where({userId}).all();
        const formattedVirtualAccounts = virtualAccounts.map((va) => {
            return {
                id: va.id,
                bankName: va.bankName,
                accountName: va.accountName,
                accountNumber: va.accountNumber
            }
        });

        const dashboard = {
            wallet: walletData,
            virtualAccounts: formattedVirtualAccounts,
            recentTransactions: formattedTransactions
        }

        return res.status(200).json({message:"Success getting dashboard info", dashboard});

    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}