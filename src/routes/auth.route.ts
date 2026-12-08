import { Router } from "express";
import { signin } from "../controllers/auth/signin.controller";
import { signup } from "../controllers/auth/signup.controller";

const route = Router();

route.post("/sign-in", signin);
route.post('/sign-up', signup);

export default route;