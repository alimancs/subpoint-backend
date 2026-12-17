import { Router } from "express";
import { getWalletData } from "../controllers/auth/wallet.controller.js";

const route = Router();

route.get("/", getWalletData);

export default route;