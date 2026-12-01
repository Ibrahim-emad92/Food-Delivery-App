import { injectable } from "tsyringe";
import { UnAuthorisedError } from "../../../common/auth/errors.js";
import { RestaurantNotFoundError } from "../../restaurant/errors.js";
import { findRestaurantById } from "../../restaurant/repository/restaurant.repo.js";
import { SystemRole } from "../../user/enums.js";
import { CreateBranchDTO, UpdateBranchDTO, UpdateBranchStatusDTO } from "../dto/branch.dto.js";
import { BranchNotFoundError } from "../errors.js";
import { createBranch, findBranchById, findBranchsByRestaurant, findNearbyBranches, updateBranch, updateBranchStatus } from "../repository/branch.repo.js";

@injectable()
export class BranchService{

    findNearby=async(lat:number,lng:number)=>{
        const rows=await findNearbyBranches(lat,lng);
        return rows;
    }

    findByRestaurant=async(restaurantId:number)=>{
        return await findBranchsByRestaurant(restaurantId);
    }

    create=async(restaurantId:number,userId:number,userRole:SystemRole,data:CreateBranchDTO)=>{
        const restaurant=await findRestaurantById(restaurantId);
        if(!restaurant){
            throw RestaurantNotFoundError();
        }

        if(userRole!== SystemRole.SYSTEM_ADMIN && (Number(restaurant.ownerId)!== Number(userId))){
            throw UnAuthorisedError();
        }

        const now=new Date();
        const branch=await createBranch({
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
        })
        return branch;
    }

    update =async(branchId:number,userId:number,userRole:SystemRole,data:UpdateBranchDTO)=>{
        const branch = await findBranchById(branchId);
        if (!branch) {
            throw BranchNotFoundError();
        }

        const restaurant = await findRestaurantById(branch.restaurantId);
        if (!restaurant) throw RestaurantNotFoundError;
        if (userRole !== SystemRole.SYSTEM_ADMIN && Number(restaurant.ownerId) !== Number(userId)) {
            throw UnAuthorisedError;
        }

        return await updateBranch(branchId,data)
    }

    updateStatus = async (branchId: number, userRole: SystemRole, data: UpdateBranchStatusDTO) => {
        if (userRole !== SystemRole.SYSTEM_ADMIN) {
            throw UnAuthorisedError;
        }

        const branch = await findBranchById(branchId);
        if (!branch) {
            throw BranchNotFoundError;
        }

        return await updateBranchStatus(branchId, data);
    }
}