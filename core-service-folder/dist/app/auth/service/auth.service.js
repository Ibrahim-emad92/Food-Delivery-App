import { SystemRole } from "../../user/enums.js";
import { createUser, findUserByEmail, findUserByEmailOrPhone } from "../../user/repository/user.repo.js";
import { CannotSignupAsSystemAdmin, IncorrectCredentials, UserAlreadyExistsError } from "../error.js";
import { createPasswordReset } from "../repository/password-reset.repo.js";
import { comparePassword, createAccessToken, createRefreshToken, generateOTP, hashPassword, hashOTP } from "../utils.js";
export class AuthService {
    register = async (data) => {
        if (data.role == SystemRole.SYSTEM_ADMIN) {
            throw CannotSignupAsSystemAdmin;
        }
        const existing = await findUserByEmailOrPhone(data.email, data.phone);
        if (existing) {
            throw UserAlreadyExistsError;
        }
        const hashedPassword = await hashPassword(data.password);
        const now = new Date();
        const user = await createUser({
            email: data.email,
            phone: data.phone,
            name: data.name,
            passwordHash: hashedPassword,
            systemRole: data.role,
            createdAt: now,
            updatedAt: now,
        });
        const payload = { userId: user.id, role: data.role, email: user.email };
        const accessToken = createAccessToken(payload);
        const refreshToken = createRefreshToken(payload);
        return {
            accessToken,
            refreshToken
        };
    };
    login = async (data) => {
        //find user by IsEmail
        const user = await findUserByEmail(data.email);
        if (!user) {
            throw IncorrectCredentials;
        }
        //compare PasswordReset
        const isMatched = comparePassword(data.password, user.passwordHash);
        //if password matched
        if (!isMatched) {
            throw IncorrectCredentials;
        }
        //generate tokens
        const payload = { userId: user.id, role: user.systemRole, email: user.email };
        const accessToken = createAccessToken(payload);
        const refreshToken = createRefreshToken(payload);
        return {
            message: "Login successful",
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                systemRole: user.systemRole,
                createdAt: user.createdAt
            }
        };
    };
    forgetPassword = async (data) => {
        const user = await findUserByEmail(data.email);
        if (!user) {
            return;
        }
        const otp = generateOTP();
        const hashedOTP = hashOTP(otp);
        await createPasswordReset({
            userId: user.id,
            otpHash: hashedOTP,
            expiresAt: new Date(Date.now() + (10 * 60 * 1000)),
            createdAt: new Date()
        });
        // TODO : send IsEmail
        console.log(`mocked email sent ${otp}`);
    };
}
export const authService = new AuthService();
