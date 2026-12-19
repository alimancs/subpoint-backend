import { Request, Response } from "express";
import { AuthorisedUserRequest } from "../../middlewares/user.middleware.js";
import { db } from "../../prisma/db.js";

const EARNING_PER_REFERRAL = 500;

export async function getReferralSummary(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;

        const user = await db.orm.public.User.whereUnique({id:userId}).include("referralsMade").first();
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        }
        const invited = user.referralsMade.length;
        const active = [...user.referralsMade.map((r)=>r.status==="COMPLETED")].length;
        const earned = EARNING_PER_REFERRAL*active;
        const referrals = [];

        if (user.referralsMade.length>0) {
            for (let r of user.referralsMade) {
                const referred = await db.orm.public.User.whereUnique({id:r.refereeId}).select("fullName", "createdAt").first();
                const s = (r.status==="COMPLETED" || r.status==="REWARDED") ? "active":"joined";
                if (referred) {                                                                                                                                                                                                                             
                    referrals.push({
                        id: r.id,
                        name: referred.fullName,
                        joinedAt: referred?.createdAt,
                        status:s,
                        reward: (r.rewardKobo ?? 0)*100,
                    });
                }
            }
        }
        const summary = {
            code: user.referralCode,
            invited,
            active,
            earned,
            rewardPerReferral: EARNING_PER_REFERRAL,
            referrals
        };

        return res.status(200).json({message:"Success getting user info", summary});

    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}