import {Request ,Response , NextFunction } from "express";
import { UserService} from "../service/user.service.js";
import { UserNotFoundError } from "../error.js";
import { validateBody } from "../../../common/validation/validate.js";
import { UpdateUserDTO } from "../dto/user.dto.js";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens.js";


@injectable()
export class UserController{
    constructor(@inject(TOKENS.UserService) private readonly userService:UserService){}

    getMe=async(req: Request, res: Response, next : NextFunction)=>{
        try {
            const userId=req.user?.userId;
            if(!userId){
                throw UserNotFoundError()
            }
            const user=await this.userService.getByUserId(userId)
            return res.status(200).json(user)
        } catch (error) {
            next(error);
        }
    }
    updateMe = async(req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateUserDTO, req.body);
            const user = await this.userService.updateProfile(req.user?.userId!, data);
            res.status(200).json({message: "Profile updated", user});
        } catch (err) {
            next(err);
        }
    }

}
