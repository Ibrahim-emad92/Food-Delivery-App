import { Router } from "express";
import { authenticate } from "../../common/auth/guard.js";
import { container } from "../../common/di/container.js";
import { TOKENS } from "../../common/di/tokens.js";
export const userRouter = Router();
const userController = container.resolve(TOKENS.UserController);
// protect
userRouter.get('/me', authenticate, userController.getMe);
userRouter.patch('/me', authenticate, userController.updateMe);
