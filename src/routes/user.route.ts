import { Router } from "express";
import { accountDelete, getDashboardData, getMe, requestAccountDelete, updateAccounPassword, updateAccounPin, updateMe } from "../controllers/auth/user.controller.js";
import walletRoute from "./wallet.route.js";
import referralsRoute from "./referrals.route.js";
import supportRoute from "./support.route.js";

const router = Router();

router.use("/wallet", walletRoute);

router.get("/me", getMe);
router.patch("/me", updateMe);

router.get("/delete", requestAccountDelete);
router.delete("/delete", accountDelete);

router.patch("/password", updateAccounPassword);
router.patch("/pin", updateAccounPin);

router.use("/referrals", referralsRoute);

router.use("/support", supportRoute);

router.get("/dashboard", getDashboardData);

export default router;