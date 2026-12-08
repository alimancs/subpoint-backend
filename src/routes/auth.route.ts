import { Router } from "express";
import { signin } from "../controllers/auth/signin.controller";
import { signup, signupSetTransactionPin } from "../controllers/auth/signup.controller";
import { sendSignupOtp, verifyOtp } from "../controllers/auth/otp.controller";

const route = Router();

route.post("/sign-in", signin);

route.post('/sign-up', signup);
route.patch('/sign-up/otp', sendSignupOtp);
route.patch('/sign-up/transaction-pin', signupSetTransactionPin);

route.patch('/otp/verify', verifyOtp);

export default route;