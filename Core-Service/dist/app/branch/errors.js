import { AppError } from "../../common/error/AppError.js";
export const BranchNotFoundError = () => new AppError('Branch not found', 404);
