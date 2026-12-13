import {Request, Response, NextFunction } from "express";
import {  BranchService } from "../service/branch.service.js";
import { CreateBranchDTO, UpdateBranchDTO, UpdateBranchStatusDTO } from "../dto/branch.dto.js";
import { validateBody } from "../../../common/validation/validate.js";
import { SystemRole } from "../../user/enums.js";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens.js";

@injectable()
export class BranchController{
    constructor(@inject(TOKENS.BranchService) private readonly branchService:BranchService){}

    create=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const data=await validateBody(CreateBranchDTO,req.body);
            const branch=await this.branchService.create(Number(req.params.restaurantId),req.user?.userId!,req.user?.role! as SystemRole,data);
            res.status(201).json({
                message:"Branch Created",
                branch
            })
        } catch (error) {
            next(error);
        }
    }

    findNearby=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const results=await this.branchService.findNearby(Number(req.query.lat),Number(req.query.lng));
            res.status(200).json({
                message:"Nearby Branches",
                data:results
            })
        } catch (error) {
            next(error)
        }
    }

    findByRestaurant=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const results=await this.branchService.findByRestaurant(Number(req.params.restaurantId));
            res.status(200).json({
                message:"Branches of Restaurant",
                data:results
            })
        }catch(error){
            next(error)
        }
    }

    update=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const data=await validateBody(UpdateBranchDTO,req.body);
            const branch=await this.branchService.update(Number(req.params.id),req.user?.userId!,req.user?.role! as SystemRole,data);
            res.status(200).json({
                message:"Branch Updated",
                branch
            })
        } catch (error) {
            next(error)
        }
    }

    updateStatus=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const data=await validateBody(UpdateBranchStatusDTO,req.body);
            const branch = await this.branchService.updateStatus(Number(req.params.id),req.user?.role! as SystemRole,data);
            res.status(200).json({
                message:"Branch Status Updated",
                branch
            })
        } catch (error) {
            next(error)
        }
    }
}
