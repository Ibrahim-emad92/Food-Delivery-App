var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { injectable } from "tsyringe";
import { UnAuthorisedError } from "../../../common/auth/errors.js";
import { RestaurantNotFoundError } from "../../restaurant/errors.js";
import { findRestaurantById } from "../../restaurant/repository/restaurant.repo.js";
import { SystemRole } from "../../user/enums.js";
import { BranchNotFoundError } from "../errors.js";
import { createBranch, findBranchById, findBranchsByRestaurant, findNearbyBranches, updateBranch, updateBranchStatus } from "../repository/branch.repo.js";
let BranchService = class BranchService {
    findNearby = async (lat, lng) => {
        const rows = await findNearbyBranches(lat, lng);
        return rows;
    };
    findByRestaurant = async (restaurantId) => {
        return await findBranchsByRestaurant(restaurantId);
    };
    create = async (restaurantId, userId, userRole, data) => {
        const restaurant = await findRestaurantById(restaurantId);
        if (!restaurant) {
            throw RestaurantNotFoundError();
        }
        if (userRole !== SystemRole.SYSTEM_ADMIN && (Number(restaurant.ownerId) !== Number(userId))) {
            throw UnAuthorisedError();
        }
        const now = new Date();
        const branch = await createBranch({
            restaurantId: restaurantId,
            label: data.label,
            countryCode: data.countryCode,
            lat: data.lat,
            lng: data.lng,
            addressText: data.addressText,
            isActive: false,
            opensAt: data.opensAt,
            closesAt: data.closesAt,
            currency: data.currency,
            deliveryRadius: data.deliveryRadius,
            commission: 0,
            createdAt: now,
            updatedAt: now,
            acceptOrders: true,
        });
        return branch;
    };
    update = async (branchId, userId, userRole, data) => {
        const branch = await findBranchById(branchId);
        if (!branch) {
            throw BranchNotFoundError();
        }
        const restaurant = await findRestaurantById(branch.restaurantId);
        if (!restaurant)
            throw RestaurantNotFoundError;
        if (userRole !== SystemRole.SYSTEM_ADMIN && Number(restaurant.ownerId) !== Number(userId)) {
            throw UnAuthorisedError;
        }
        return await updateBranch(branchId, data);
    };
    updateStatus = async (branchId, userRole, data) => {
        if (userRole !== SystemRole.SYSTEM_ADMIN) {
            throw UnAuthorisedError;
        }
        const branch = await findBranchById(branchId);
        if (!branch) {
            throw BranchNotFoundError;
        }
        return await updateBranchStatus(branchId, data);
    };
};
BranchService = __decorate([
    injectable()
], BranchService);
export { BranchService };
