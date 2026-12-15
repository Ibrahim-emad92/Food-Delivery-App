var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { db } from "../../../common/knex/knex.js";
import { SystemRole } from "../../user/enums.js";
import { createUser, findUserByEmail, findUserByEmailOrPhone, updateUserPassword } from "../../user/repository/user.repo.js";
import { CannotSignupAsSystemAdmin, IncorrectCredentials, InvalidOTPError, RestaurantDataRequiredError, UserAlreadyExistsError } from "../error.js";
import { createPasswordReset, findLatestPasswordByUserId, updatePasswordResetConsumedAt } from "../repository/password-reset.repo.js";
import { comparePassword, createAccessToken, createRefreshToken, generateOTP, hashPassword, hashOTP, verifyRefreshToken } from "../utils.js";
import { RestaurantService } from "../../restaurant/service/restaurant.service.js";
import { activateMemberByUserId, findRestaurantMemberWithRole } from "../../rbac/repository/restaurant-member.repo.js";
import { findBranchIdsByMemberId } from "../../rbac/repository/member-branch.repo.js";
import { UserService } from "../../user/service/user.service.js";
import { MemberService } from "../../rbac/service/member.service.js";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens.js";
let AuthService = class AuthService {
    restaurantService;
    userService;
    memberService;
    constructor(restaurantService, userService, memberService) {
        this.restaurantService = restaurantService;
        this.userService = userService;
        this.memberService = memberService;
    }
    register = async (data) => {
        if (data.role == SystemRole.SYSTEM_ADMIN) {
            throw CannotSignupAsSystemAdmin();
        }
        const existing = await findUserByEmailOrPhone(data.email, data.phone);
        if (existing) {
            throw UserAlreadyExistsError();
        }
        const hashedPassword = await hashPassword(data.password);
        const now = new Date();
        const trx = await db.transaction();
        let user;
        let restaurant;
        try {
            user = await createUser({
                email: data.email,
                phone: data.phone,
                name: data.name,
                passwordHash: hashedPassword,
                systemRole: data.role,
                createdAt: now,
                updatedAt: now,
            }, trx);
            if (data.role == SystemRole.RESTAURANT_USER) {
                if (data.restaurant == undefined) {
                    throw RestaurantDataRequiredError;
                }
                restaurant = await this.restaurantService.create(user.id, data.restaurant, trx);
            }
            await trx.commit();
        }
        catch (error) {
            await trx.rollback();
            throw error;
        }
        const payload = { userId: user.id, role: data.role, email: user.email };
        const accessToken = createAccessToken(payload);
        const refreshToken = createRefreshToken(payload);
        return {
            message: "successful registered user",
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                systemRole: user.systemRole,
                createdAt: user.createdAt
            },
            restaurant
        };
    };
    login = async (data) => {
        //find user by IsEmail
        const user = await findUserByEmail(data.email);
        if (!user) {
            throw IncorrectCredentials;
        }
        //compare PasswordReset
        const isMatched = await comparePassword(data.password, user.passwordHash);
        //if password matched
        if (!isMatched) {
            throw IncorrectCredentials;
        }
        let restaurantMemberInfo = null;
        if (user.systemRole == SystemRole.RESTAURANT_USER) {
            const memberData = await findRestaurantMemberWithRole(user.id);
            const branchIds = await findBranchIdsByMemberId(memberData.member.id);
            if (memberData) {
                restaurantMemberInfo = {
                    restaurantId: memberData.member.restaurantId,
                    restaurantRole: memberData.roleName,
                    branchIds
                };
            }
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
    resetPassword = async (data) => {
        // find User
        const user = await findUserByEmail(data.email);
        if (!user) {
            throw InvalidOTPError;
        }
        //find reset PasswordReset
        const reset = await findLatestPasswordByUserId(user.id);
        if (!reset) {
            throw InvalidOTPError;
        }
        //verify otp and expire date
        const inputOTPHash = hashOTP(data.otp);
        if (inputOTPHash != reset.otpHash || reset.isExpired()) {
            throw InvalidOTPError;
        }
        // update user PasswordReset
        const hashedPassword = await hashPassword(data.newPassword);
        await updateUserPassword(user.id, hashedPassword);
        // update reset Password
        await updatePasswordResetConsumedAt(reset.id);
        return user;
    };
    refresh = async (refreshToken) => {
        if (!refreshToken) {
            throw IncorrectCredentials;
        }
        const payload = verifyRefreshToken(refreshToken);
        const accessToken = createAccessToken({ userId: payload.userId, role: payload.role, email: payload.email });
        return { accessToken };
    };
    acceptInvite = async (data) => {
        const user = await this.resetPassword(data);
        await activateMemberByUserId(user.id);
    };
};
AuthService = __decorate([
    injectable(),
    __param(0, inject(TOKENS.RestaurantService)),
    __param(1, inject(TOKENS.UserService)),
    __param(2, inject(TOKENS.MemberService)),
    __metadata("design:paramtypes", [RestaurantService,
        UserService,
        MemberService])
], AuthService);
export { AuthService };
