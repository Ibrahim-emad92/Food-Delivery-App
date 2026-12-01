import { Router } from 'express';
import { container } from '../../common/di/container.js';
import { AuthController } from './contoller/auth.controller.js';
import { TOKENS } from '../../common/di/tokens.js';

export const authRouter=Router();

const authController = container.resolve<AuthController>(TOKENS.AuthController);


authRouter.post('/register',authController.register);
authRouter.post('/login',authController.login);
authRouter.post('/forget-password',authController.forgetPassword);
authRouter.post('/reset-password',authController.resetPassword);
authRouter.post('/refresh',authController.refresh);
authRouter.post('/accept-invite', authController.acceptInvite);