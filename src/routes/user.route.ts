import { Router } from "express";
import { accountDelete, getMe, requestAccountDelete, updateAccounPassword, updateAccounPin, updateMe } from "../controllers/auth/user.controller.js";
import { authorizeUser } from "../middlewares/user.middleware.js";
import walletRoute from "./wallet.route.js";

const router = Router();

router.use("/wallet", walletRoute);

router.get("/me", getMe);
router.patch("/me", updateMe);

router.get("/delete", requestAccountDelete);
router.delete("/delete", accountDelete);

router.patch("/password", updateAccounPassword);
router.patch("/pin", updateAccounPin);

export default router;