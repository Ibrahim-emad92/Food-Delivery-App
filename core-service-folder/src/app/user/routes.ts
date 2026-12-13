import {Router} from "express";
import {authenticate} from "../../common/auth/guard.js";
import {UserController} from "./controller/user.controller.js";
import { container } from "../../common/di/container.js";
import { TOKENS } from "../../common/di/tokens.js";

export const userRouter = Router();

const userController = container.resolve<UserController>(TOKENS.UserController);

// protect
userRouter.get('/me',authenticate ,userController.getMe);
userRouter.patch('/me', authenticate, userController.updateMe);