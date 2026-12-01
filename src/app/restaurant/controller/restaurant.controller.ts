import { RestaurantService } from "../service/restaurant.service.js";
import { NextFunction, Request, Response } from "express";
import { validateBody } from "../../../common/validation/validate.js";
import { CreateRestaurantDTO, UpdateRestaurantDTO, UpdateRestaurantStatusDTO } from "../dto/restaurant.dto.js";
import { SystemRole } from "../../user/enums.js";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens.js";

@injectable()
export class RestaurantController {
    constructor(@inject(TOKENS.RestaurantService)private readonly restaurantService: RestaurantService) { }



    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            console.log("user:", req.user);
            console.log("role:", req.user?.role)
            const data = await validateBody(CreateRestaurantDTO, req.body);
            const result = await this.restaurantService.createWithOwner(req.user?.role! as SystemRole, data);
            
            res.status(201).json({
                message: "Restaurant created",
                result
            })
        } catch (error) {
            next(error)
        }
    }

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.restaurantService.findAll();
            res.status(200).json({ data: result });
        } catch (err) {
            next(err);
        }
    }

    getById=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const result=await this.restaurantService.findById(Number(req.params.id));
            res.status(200).json({
                data: result
            })
        } catch (error) {
            next(error)
        }
    }

    update=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const data=await validateBody(UpdateRestaurantDTO,req.body);
            const result=await this.restaurantService.update(Number(req.params.id),Number(req.user?.userId),req.user?.role! as SystemRole,data);
            res.status(200).json({
                message:"Restaurant updated",
                data:result
            })
        } catch (error) {
            next(error)
        }
    }

    updateStatus=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const data=await validateBody(UpdateRestaurantStatusDTO,req.body);
            const result=await this.restaurantService.updateStatus(Number(req.params.id),req.user?.role! as SystemRole,data);
            res.status(200).json({
                message:"Restaurant status updated",
                data:result
            })
        }
        catch(error){
            next(error)
        }
    }
}
