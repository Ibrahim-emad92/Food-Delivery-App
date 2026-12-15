import { AppError } from "../../common/error/AppError.js";
export const ProductNotFoundError = () => new AppError('Product not found', 404);
