import { AppError } from "../../common/error/AppError.js";
export const NotAuthenticated = () => new AppError('User not authenticated', 401);
export const UnAuthorisedError = () => new AppError('User not authorised', 403);
