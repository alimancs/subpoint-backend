import { Router } from "express";
import { submitSupportTicket } from "../controllers/auth/support.controller.js";

const router = Router();

router.post("/ticket", submitSupportTicket);

export default router;