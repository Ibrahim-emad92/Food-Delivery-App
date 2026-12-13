import { Knex } from "knex";
import { RegisterRestaurantDTO } from "../../auth/dto/auth.dto.js";
import { RestaurantStatus } from "../enums.js";
import { RestaurantEntity } from "../entity/restaurant.entity.js";
import { createRestaurant, findAllRestaurants, findRestaurantById, updateRestaurant, updateRestaurantStatus } from "../repository/restaurant.repo.js";
import { SystemRole } from "../../user/enums.js";
import { CreateRestaurantDTO, UpdateRestaurantDTO, UpdateRestaurantStatusDTO } from "../dto/restaurant.dto.js";
import { UnAuthorisedError } from "../../../common/auth/errors.js";
import { createUser, findUserByEmailOrPhone } from "../../user/repository/user.repo.js";
import { OwnerAlreadyExistsError, RestaurantNotFoundError } from "../errors.js";
import { hashPassword } from "../../auth/utils.js";
import { db } from "../../../common/knex/knex.js";
import { injectable } from "tsyringe";


@injectable()
export class RestaurantService{


    createWithOwner=async(userRole:SystemRole,data:CreateRestaurantDTO)=>{
        if(userRole !== SystemRole.SYSTEM_ADMIN){
            throw UnAuthorisedError();
        }

        const existing=await findUserByEmailOrPhone(data.owner.email,data.owner.phone);
        if(existing){
            throw OwnerAlreadyExistsError();
        }

        const hashedPassword=await hashPassword(data.owner.password);
        const now=new Date();
        const trx=await db.transaction();

        try {
            const user=await createUser({
                email: data.owner.email,
                phone: data.owner.phone,
                name: data.owner.name,
                passwordHash: hashedPassword,
                systemRole: SystemRole.RESTAURANT_USER,
                createdAt: now,
                updatedAt: now,
            },trx)

            const restaurant=await createRestaurant({
                ownerId: user.id,
                name: data.name,
                logoURL: data.logoUrl ?? "",
                primaryCountry: data.primaryCountry,
                status: RestaurantStatus.ACTIVE,
                createdAt: now,
                updatedAt: now,
                statusUpdatedAt: now,
            },trx)

            await trx.commit();

            return {
                restaurant,
                owner: {
                    id: user.id,
                    email: user.email,
                    phone: user.phone,
                    name: user.name,
                    systemRole: user.systemRole,
                },
            };
            
        } catch (error) {
            await trx.rollback();
            throw error;
        }
    }


    create=async (userId:number,data:RegisterRestaurantDTO,trx:Knex)=>{
        const now=new Date();
        const restaurant=new RestaurantEntity({
             ownerId: userId,
            name: data.name,
            logoURL: data.logoURL,
            primaryCountry: data.primaryCountry,
            status: RestaurantStatus.PENDING,
            createdAt: now,
            updatedAt: now,
            statusUpdatedAt: now
        })
        const result=await createRestaurant(restaurant,trx);
        return result;
    }

    findAll=async ()=>{
        const result=await findAllRestaurants();
        return result;
    }

    findById=async(id:number)=>{
        const restaurant =await findRestaurantById(id);
        if(!restaurant){
            throw RestaurantNotFoundError();
        }
        return restaurant;
    }

    update =async(id:number,userId:number,userRole:SystemRole,data:UpdateRestaurantDTO)=>{
        const restaurant = await findRestaurantById(id);
        if(!restaurant){
            throw RestaurantNotFoundError();
        }
        if(userRole!==SystemRole.SYSTEM_ADMIN && Number(restaurant.ownerId)!==Number(userId)){
            throw UnAuthorisedError();
        }
        return await updateRestaurant(id,data);
    }

    updateStatus=async(id:number,userRole:SystemRole,data:UpdateRestaurantStatusDTO)=>{
        if (userRole !== SystemRole.SYSTEM_ADMIN) {
            throw UnAuthorisedError;
        }
        const restaurant = await findRestaurantById(id);
        if (!restaurant) {
            throw RestaurantNotFoundError;
        }
        return await updateRestaurantStatus(id, data.status);
    }
}
