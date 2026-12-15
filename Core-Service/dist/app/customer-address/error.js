import { AppError } from "../../common/error/AppError.js";
export const AddressNotFoundError = () => new AppError('Address not found', 404);
export const UserNotFoundError = () => new AppError('User not found', 404);
export const UserNotAuthenticatedError = () => new AppError('User not authenticated', 401);
export const ErrorID = () => new AppError('ID in valide', 400);
