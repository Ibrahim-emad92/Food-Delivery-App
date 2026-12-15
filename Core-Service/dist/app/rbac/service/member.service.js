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
import { inject, injectable } from "tsyringe";
import { db } from "../../../common/knex/knex.js";
import { toMs } from "../../../common/utils/time.js";
import { createPasswordReset } from "../../auth/repository/password-reset.repo.js";
import { generateOTP, hashOTP } from "../../auth/utils.js";
import { SystemRole } from "../../user/enums.js";
import { MemberBranch } from "../entity/member-branch.entity.js";
import { MemberStatus } from "../enums.js";
import { CannotCreateOwnerUserError, CannotDeleteOwnerError, InvalidBranchIdsError, MemberNotFoundError, RoleNotFoundError } from "../errors.js";
import { countBranchesByIdsAndRestaurant, setMemberBranches } from "../repository/member-branch.repo.js";
import { createRestaurantMember, deleteMember, findMembersByRestaurantId, findMemberWithRoleName, updateMember } from "../repository/restaurant-member.repo.js";
import { findRoleByName } from "../repository/role.repo.js";
import { TOKENS } from "../../../common/di/tokens.js";
import { UserService } from "../../user/service/user.service.js";
import { AppError } from "../../../common/error/AppError.js";
import { getPermissionsDetailsByRoleName } from "../repository/permission.repo.js";
let MemberService = class MemberService {
    userService;
    constructor(userService) {
        this.userService = userService;
    }
    async createOwnerMember(restaurantId, userId, trx) {
        const ownerRoleId = await findRoleByName('owner', trx);
        if (!ownerRoleId)
            throw RoleNotFoundError;
        const now = new Date();
        return createRestaurantMember({
            restaurantId,
            userId,
            roleId: ownerRoleId,
            status: MemberStatus.ACTIVE,
            createdAt: now,
            updatedAt: now,
        }, trx);
    }
    async createMember(restaurantId, data) {
        // dont accept owner role creation
        if (data.role == 'owner') {
            throw CannotCreateOwnerUserError;
        }
        // find roleId by role name
        const roleId = await findRoleByName(data.role);
        if (!roleId) {
            throw RoleNotFoundError;
        }
        // validate branchIds belong to this restaurant
        const branchIds = data.branchIds || [];
        await this.validateBranchOwnership(branchIds, restaurantId);
        // create user, member, assign branches
        const trx = await db.transaction();
        try {
            const now = new Date();
            const user = await this.userService.create({
                email: data.email,
                phone: data.phoneNumber,
                name: data.name,
                password: '',
                systemRole: SystemRole.RESTAURANT_USER,
            }, trx);
            const member = await createRestaurantMember({
                restaurantId,
                userId: user.id,
                roleId,
                createdAt: now,
                updatedAt: now,
                status: MemberStatus.INACTIVE
            }, trx);
            // assign branches
            const rows = branchIds.map(branchId => new MemberBranch({
                branchId: branchId,
                memberId: member.id,
                createdAt: now,
            }));
            await setMemberBranches(member.id, rows, trx);
            // generate otp, create password reset record and send email
            const otp = generateOTP();
            const hashedOtp = hashOTP(otp);
            await createPasswordReset({
                userId: user.id,
                otpHash: hashedOtp,
                expiresAt: new Date(Date.now() + toMs(7, 'd')),
                createdAt: new Date(),
            }, trx);
            // TODO: send email
            console.log(`mocked email sent ${otp}`);
            await trx.commit();
            return {
                message: "Member invited successfully",
                member: {
                    id: member.id,
                    userId: user.id,
                    email: data.email,
                    name: data.name,
                    phone: data.phoneNumber,
                    role: data.role,
                    status: MemberStatus.INACTIVE,
                    branchIds,
                }
            };
        }
        catch (err) {
            await trx.rollback();
            throw err;
        }
    }
    async listMembers(restaurantId) {
        const members = await findMembersByRestaurantId(restaurantId);
        return { data: members };
    }
    async updateMember(restaurantId, memberId, data) {
        // single query: member + role name
        const result = await findMemberWithRoleName(memberId);
        if (!result || Number(result.member.restaurantId) !== Number(restaurantId)) {
            throw MemberNotFoundError();
        }
        const updateData = {};
        if (data.role) {
            const roleId = await findRoleByName(data.role);
            if (!roleId)
                throw RoleNotFoundError;
            updateData.roleId = roleId;
        }
        if (data.status) {
            updateData.status = data.status;
        }
        await updateMember(memberId, updateData);
        return { message: "Member updated successfully" };
    }
    async deleteMember(restaurantId, memberId) {
        // single query: member + role name (no N+1)
        const result = await findMemberWithRoleName(memberId);
        if (!result || Number(result.member.restaurantId) !== Number(restaurantId)) {
            throw MemberNotFoundError;
        }
        if (result.roleName === 'owner') {
            throw CannotDeleteOwnerError();
        }
        await deleteMember(memberId);
        return { message: "Member deleted successfully" };
    }
    async updateMemberBranches(restaurantId, memberId, data) {
        // single query: member + role name (no N+1)
        const result = await findMemberWithRoleName(memberId);
        if (!result || Number(result.member.restaurantId) !== Number(restaurantId)) {
            throw MemberNotFoundError;
        }
        if (result.roleName === 'owner') {
            throw new AppError('Cannot assign branches to owners, they have access to all branches', 400);
        }
        // validate branchIds belong to this restaurant (single COUNT query)
        await this.validateBranchOwnership(data.branchIds, restaurantId);
        const now = new Date();
        const rows = data.branchIds.map(branchId => new MemberBranch({
            branchId,
            memberId: result.member.id,
            createdAt: now,
        }));
        await setMemberBranches(memberId, rows);
        return {
            message: "Member branch assignments updated successfully",
            branchIds: data.branchIds,
        };
    }
    async getRolePermissions(roleName) {
        const permissions = await getPermissionsDetailsByRoleName(roleName);
        return { role: roleName, permissions };
    }
    async validateBranchOwnership(branchIds, restaurantId) {
        if (branchIds.length === 0)
            return;
        const count = await countBranchesByIdsAndRestaurant(branchIds, restaurantId);
        if (count !== branchIds.length) {
            throw InvalidBranchIdsError();
        }
    }
};
MemberService = __decorate([
    injectable(),
    __param(0, inject(TOKENS.UserService)),
    __metadata("design:paramtypes", [UserService])
], MemberService);
export { MemberService };
