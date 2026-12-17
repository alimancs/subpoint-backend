import { Router } from "express";
import authRoute from "./auth.route.js";
import userRoute from "./user.route.js";
import { authorizeUser } from "../middlewares/user.middleware.js";

const router = Router();

router.use("/auth", authRoute);
router.use("/user", authorizeUser, userRoute);

export default router;