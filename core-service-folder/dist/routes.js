import { Router } from "express";
import { authRouter } from "./app/auth/routes.js";
export const routes = Router();
routes.use('/auth', authRouter);
