import { isEmail, parseIdentifier } from "../../common/utils/identifier";
import { generateSessionTokens } from "../../lib/auth/token";
import { db } from "../../prisma/db";
import bcrypt from "bcryptjs";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export async function signin_user(username:string, password:string):Promise<{refresh_token:string|null, access_token:string|null, message:string}> {
    if (!username || parseIdentifier(username).type==="invalid") {
        return {refresh_token:null, access_token:null, message:"Invalid Phone or email address"};
    }
    if (!password || password.length==0) {
        return {refresh_token:null, access_token:null, message:"Invalid password format"}
    };

    const isUsernameEmail = isEmail(username);
    const user = isUsernameEmail ? await db.orm.public.User.where({email:username}).first():
    await db.orm.public.User.where({phone:username}).first();
    if (!user) {
        return {refresh_token:null, access_token:null, message:isUsernameEmail?"Invalid email address":"Invalid phone"};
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

    const {refresh_token, access_token} = generateSessionTokens(user.id, session.id);
    return {refresh_token, access_token, message:"Session created successfully"};
}