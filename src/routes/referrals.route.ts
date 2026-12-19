import { Router } from "express";
import { getReferralSummary } from "../controllers/auth/referrals.controller.js";

const router = Router();

router.get("/summary", getReferralSummary);

export default router;