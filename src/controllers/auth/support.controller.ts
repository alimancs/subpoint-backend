import { Request, Response } from "express";
import { AuthorisedUserRequest } from "../../middlewares/user.middleware.js";
import { db } from "../../prisma/db.js";
import { resolveTicketTopicEnum } from "../../lib/support/support-helpers.js";
import { generateTicketCode } from "../../lib/generate-code.js";



export async function submitSupportTicket(req:Request, res:Response) {
    try {
        const {user:{userId}} = req as AuthorisedUserRequest;
        const {topic, message} = req.body;
        const reference = req.body?.reference ?? undefined;

        if (!topic) {
            return res.status(400).json({message:"Invalid topic, topic required"});
        }
        if (!message || message.length<2) {
            return res.status(400).json({message:"Invalid message, clear message required"});
        }

        const user = await db.orm.public.User.whereUnique({id:userId}).select("fullName").first();
        if (!user) {
            return res.status(404).json({message:"Failed to resolve user"});
        }
        
        
        const ticketCode = await generateTicketCode(user.fullName);
        const ticket = await db.orm.public.SupportTicket.create({
            topic:resolveTicketTopicEnum(topic),
            userId,
            message,
            transactionReference:reference,
            ticketCode
        })
        if (!ticket) {
            return res.status(404).json({message:"Failed to submit ticket"});
        }

        return res.status(200).json({message:"Success getting user info", ticketId:ticketCode});

    } catch(err:any) {
        console.error("Process error:", err?.message || err || "Unknown error");
        res.status(500).json({ message: "Internal server error" });
    }
}