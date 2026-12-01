import { AppError } from "../../common/error/AppError.js";

export const UserNotFoundError = () => new AppError('User not found', 404);