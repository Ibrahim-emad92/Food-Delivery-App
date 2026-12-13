import { validateBody } from "../../../common/validation/validate.js";
import { ForgetPasswordDTO, LoginDTO, RegisterDTO } from "../dto/auth.dto.js";
import { authService } from "../service/auth.service.js";
export class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    register = async (req, res, next) => {
        try {
            // 1. validate req.body
            const data = await validateBody(RegisterDTO, req.body);
            // 2. call service
            const result = await this.authService.register(data);
            // 3. respond
            res.status(201).json(result);
        }
        catch (err) {
            next(err);
        }
    };
    login = async (req, res, next) => {
        try {
            const data = await validateBody(LoginDTO, req.body);
            const result = await this.authService.login(data);
            res.status(200).json(result);
        }
        catch (error) {
            next(error);
        }
    };
    forgetPassword = async (req, res, next) => {
        try {
            const data = await validateBody(ForgetPasswordDTO, req.body);
            await this.authService.forgetPassword(data);
            res.status(200).json({
                message: "Email sent with OTP"
            });
        }
        catch (error) {
            next(error);
        }
    };
}
export const authController = new AuthController(authService);
