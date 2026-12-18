import { Router } from "express";
import { forgotPasswordUpdate, refresh, requestForgotPassword, signin, signout } from "../controllers/auth/session.controller.js";
import { signup, signupSetTransactionPin } from "../controllers/auth/signup.controller.js";
import { sendSignupOtp, verifyOtp } from "../controllers/auth/otp.controller.js";

const route = Router();

route.post("/sign-in", signin);
route.post("/sign-out", signout);
route.get("/refresh", refresh);

route.post('/sign-up', signup);
route.patch('/sign-up/otp', sendSignupOtp);
route.patch('/sign-up/transaction-pin', signupSetTransactionPin);

route.post('/forgot-password', requestForgotPassword);
route.patch('/forgot-password', forgotPasswordUpdate);

route.patch('/otp/verify', verifyOtp);

export default route;