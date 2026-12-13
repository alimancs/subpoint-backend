import { isEmail, normalizeNigerianPhone, parseIdentifier } from "../../common/utils/identifier.js";
import { generateSessionTokens, tokenFromString } from "../../lib/auth/token.js";
import { SignUpPayload } from "../../lib/auth/types.js";
import { sendOtpEmailService } from "../../lib/email/client.js";
import { generateReferralCode } from "../../lib/referral-code.js";
import { db } from "../../prisma/db.js";
import bcrypt from "bcryptjs";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export async function signin_user(username:string, password:string):Promise<{refresh_token:string|null, access_token:string|null, message:string}> {
    if (!username || parseIdentifier(username).type==="invalid") {
        return {refresh_token:null, access_token:null, message:"Invalid Phone or email address"};
    }
    if (!password || password.length==0) {
        return {refresh_token:null, access_token:null, message:"Invalid password format"}
    };

    const isUsernameEmail = isEmail(username.trim());
    const normalizedEmail = username.trim().toLowerCase();
    const user = isUsernameEmail ? await db.orm.public.User.where({email:normalizedEmail}).first():
    await db.orm.public.User.where({phone:normalizeNigerianPhone(username.trim())}).first();
    if (!user) {
        return {refresh_token:null, access_token:null, message:isUsernameEmail?"Invalid email address or password":"Invalid phone or password"};
    };

    const hashedPassword = user.password;
    const isPasswordMatch = await bcrypt.compare(password, hashedPassword);
    if (!isPasswordMatch) {
        return {refresh_token:null, access_token:null, message:"Invalid login credentials, enter a valid email/phone and password"};
    }
    
    const expiresAt = new Date(Date.now() + 7 * DAY_IN_MS);
    const session = await db.orm.public.Session.create({
        userId:user.id,
        expiresAt
    });
    if (!session) {
        return {refresh_token:null, access_token:null, message:"Failed to create session"};
    }

    const {refresh_token, access_token} = generateSessionTokens(user.id, session.id, user.fullName, user.email);
    return {refresh_token, access_token, message:"Session created successfully"};
}

export async function create_user(data:SignUpPayload):Promise<{success:boolean, message:string, fieldErrors:any[]}>{
    const {
        fullName,
        email,
        phone,
        password,
        acceptedTerms,
        marketingOptIn,
        referralCode
    } = data;

    if (!acceptedTerms) {
        return {
            success:false, 
            fieldErrors:[],
            message:"Accepting terms is required to set up an account"
        }
    };
    if (!fullName) {
        return {
            success:false, 
            fieldErrors:[{"fullName":"Fullname field required"}],
            message:"Invalid or missing field"
        }
    };
    if (!email && !isEmail(email)) {
        return {
            success:false, 
            fieldErrors:[{"email":"A valid email required"}],
            message:"Invalid or missing field"
        }
    };
    const normalizedPhone = normalizeNigerianPhone(phone.trim());
    if (!phone || !normalizedPhone) {
        return {
            success:false, 
            fieldErrors:[{"phone":"A valid phone number required"}],
            message:"Invalid or missing field"
        }
    };
    if (!password) {
        return {
            success:false, 
            fieldErrors:[{"password":"Password field required"}],
            message:"Invalid or missing field"
        }
    };
    const normalizedEmail = email.trim().toLowerCase();
    const userWithEmailExist = await db.orm.public.User.where({email:normalizedEmail}).first();
    if (userWithEmailExist && userWithEmailExist.status!=="UNVERIFIED") {
        return {
            success:false, 
            fieldErrors:[{"email":"Account with this email already exists"}],
            message:"Email already used, Please try a different email or login"
        }
    }
    const userWithPhoneExist = await db.orm.public.User.where({phone:normalizedPhone}).first();
    if (userWithPhoneExist && userWithPhoneExist.status!=="UNVERIFIED") {
        return {
            success:false, 
            fieldErrors:[{"phone":"Account with this phone number already exists"}],
            message:"Phone number already used, Please try a different phone or login"
        }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userReferralCode = await generateReferralCode(fullName.trim(), 20);
    const newUser = await db.orm.public.User.create({
        fullName:fullName.trim(),
        password:passwordHash,
        email:normalizedEmail,
        acceptedTerms,
        marketingOptIn,
        phone:normalizedPhone,
        referralCode:userReferralCode
    });
    if (!newUser) {
        return {
            success:false, 
            fieldErrors:[],
            message:"Failed to setup account"
        }
    };

    const otpCode = `${Math.floor(100000 + Math.random() * 900000)}`;
    const otpHash = await bcrypt.hash(otpCode, 10);
    const expiresAt = new Date(Date.now()+10*60*1000);
    const token = tokenFromString(expiresAt.toISOString()+email+otpHash);

    await db.orm.public.EmailVerification.upsert({
        create: {
            email: normalizedEmail,
            otpHash,
            verified: false,
            attempts:0,
            expiresAt,
            token,
            purpose:"SIGN_UP"
        },
        update: {
            otpHash,
            verified: false,
            attempts:0,
            expiresAt,
            token,
            purpose:"SIGN_UP"
        },
        conflictOn: { email: normalizedEmail },
    });
    await sendOtpEmailService({otp:otpCode, email:normalizedEmail, purpose:"signup"});

    if (referralCode) {
        const referrer = await db.orm.public.User.whereUnique({referralCode}).select("id").first();
        if (referrer) {
            await db.orm.public.Referral.create({
                refereeId:newUser.id,
                referrerId:referrer.id,
            })
        }
    }

    return {success:true, message:"Account setup successfull and otp sent", fieldErrors:[]}
};
