import { Request,Response,NextFunction } from "express";
import { NotAuthenticated } from "./errors.js";
import { verifyAccessToken } from "../../app/auth/utils.js";



export function authenticate(req:Request,res:Response,next:NextFunction){
    const token=req.cookies.access_token;
    if(!token){
        throw NotAuthenticated()
    }
    req.user=verifyAccessToken(token)
    next();
}