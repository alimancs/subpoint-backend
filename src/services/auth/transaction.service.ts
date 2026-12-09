import { isEmail } from "../../common/utils/identifier.js";
import { db } from "../../prisma/db.js";
import bcrypt from "bcryptjs";

export async function set_user_transaction_pin(token:string, email:string, pin:string):Promise<{success:boolean, message:string}>{
    if (!token) {
        return {
            success:false, 
            message:"Invalid or missing token"
        }
    };
    if (!email && !isEmail(email)) {
        return {
            success:false, 
            message:"Invalid or missing email",
        }
    };
    const normalizedEmail = email.trim().toLowerCase();
    const user = await db.orm.public.User.whereUnique({email:normalizedEmail}).first();
    if (!user) {
        return {
            success:false, 
            message:"Invalid or missing email",
        }
    };
    if (user.status!=="ACTIVE") {
        return {
            success:false, 
            message:"Inactive user account, please contact our support to resolve this",
        }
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

    const pinHash = await bcrypt.hash(pin, 10);
    await db.orm.public.User.whereUnique({id:user.id}).update({
        transactionPin:pinHash
    });
    await db.orm.public.EmailVerification.whereUnique({id:emailVerification.id}).update({
        token:"",
        verified:false,
        otpHash:""
    });

    return {success:true, message:"Transaction pin set up success"};
}