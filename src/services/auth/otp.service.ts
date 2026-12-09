import { isEmail } from "../../common/utils/identifier.js";
import { tokenFromString } from "../../lib/auth/token.js";
import { VerificationsPurpose } from "../../lib/auth/types.js";
import { sendOtpEmailService } from "../../lib/email/client.js";
import { OtpPurpose } from "../../lib/email/types.js";
import { db } from "../../prisma/db.js";
import bcrypt from "bcryptjs";

const verification_purpose:Record<OtpPurpose, VerificationsPurpose> = {
    "signup":"SIGN_UP",
    "password-reset":"RESET_PASSWORD",
    "email-change":"CHANGE_EMAIL", 
    "password-change":"RESET_PASSWORD",
    "delete-account":"DELETE_ACCOUNT"
}

export async function send_otp(email:string, purpose:OtpPurpose, is_new:boolean=true):Promise<{success:boolean, message:string}> {
    if (!email && !isEmail(email)) {
        return {
            success:false, 
            message:"Invalid or missing email"
        }
    };
    const normalizedEmail = email.trim().toLowerCase();
    const otpCode = `${Math.floor(100000 + Math.random() * 900000)}`;
    const otpHash = await bcrypt.hash(otpCode, 10);
    const expiresAt = new Date(Date.now()+10*60*1000);
    const token = tokenFromString(expiresAt.toISOString()+email+otpHash);
    const previousEmailVerification = await db.orm.public.EmailVerification.whereUnique({email:normalizedEmail}).first();
    const attempts = is_new ? 0 :( previousEmailVerification ? previousEmailVerification.attempts+1:0);
    await db.orm.public.EmailVerification.upsert({
    create: {
        email: normalizedEmail,
        otpHash,
        verified: false,
        attempts,
        expiresAt,
        token,
        purpose:verification_purpose[purpose]
    },
    update: {
        otpHash,
        verified: false,
        attempts,
        expiresAt,
        token,
        purpose:verification_purpose[purpose]
    },
    conflictOn: { email: normalizedEmail },
    });

    await sendOtpEmailService({otp:otpCode, email:normalizedEmail, purpose});

    return {success:true, message:"OTP sent successfully"};
}

export async function verify_otp(email:string, otp:string):Promise<{success:boolean, token:string | null, message:string}> {
    if (!otp) {
        return {
            success:false, 
            message:"Invalid or missing OTP code",
            token:null
        }
    };
    if (!email && !isEmail(email)) {
        return {
            success:false, 
            message:"Invalid or missing email",
            token:null
        }
    };
    const normalizedEmail = email.trim().toLowerCase();

    const emailVerification = await db.orm.public.EmailVerification.whereUnique({
        email:normalizedEmail
    }).first();
    if (!emailVerification) {
        return {
            success:false,
            message:"Invalid email verification session, please restart session",
            token:null
        }
    }
    if (emailVerification.expiresAt && emailVerification.expiresAt < new Date()) {
        return {
            success:false,
            message:"Expired OTP code, please request a new one",
            token:null
        }
    };

    const isOtpMatch = await bcrypt.compare(otp, emailVerification.otpHash);
    if (!isOtpMatch) {
        return {
            success:false,
            message:"Invalid OTP code, no match",
            token:null
        }
    }

    await db.orm.public.EmailVerification.whereUnique({
        email:normalizedEmail
        })
        .update({
            verified:true
        })
    await db.orm.public.User.whereUnique({
        email:normalizedEmail
        })
        .update({
            status:"ACTIVE"
        })

    return {success:true, token:emailVerification.token, message:"Success verifying email"};

}