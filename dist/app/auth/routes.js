import { Router } from 'express';
import { authController } from "./contoller/auth.controller.js";
export const authRouter = Router();
authRouter.post('/register', authController.register);
authRouter.post('/login', authController.login);
authRouter.post('/forget-password', authController.forgetPassword);
