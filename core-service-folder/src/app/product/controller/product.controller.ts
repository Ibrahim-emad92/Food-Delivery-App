import { Request,Response,NextFunction } from "express";
import { ProductService } from "../service/product.service.js";
import { CreateProductDTO, UpdateProductDTO } from "../dto/product.dto.js";
import { validateBody } from "../../../common/validation/validate.js";
import { SystemRole } from "../../user/enums.js";
import { TOKENS } from "../../../common/di/tokens.js";
import { inject, injectable } from "tsyringe";


@injectable()
export class ProductController{
    constructor(@inject(TOKENS.ProductService)private readonly productService:ProductService){}


    create=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const data=await validateBody(CreateProductDTO,req.body);
            const product=await this.productService.create(Number(req.params.restaurantId),req.user?.userId!,req.user?.role! as SystemRole , data);
            res.status(201).json({
                message: "Product created successfully",
                data: product
            });
        } catch (error) {
            next(error);
        }
    }

    findByRestaurant=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const results=await this.productService.findByRestaurant(Number(req.params.restaurantId),req.user?.userId!,req.user?.role! as SystemRole);
            res.status(200).json({
                message: "Products fetched successfully",
                data: results
            })
        } catch (error) {
            next(error)
        }
    }

    findCategories=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const results=await this.productService.findCategories(Number(req.params.restaurantId));
            res.status(200).json({
                message: "Categories fetched successfully",
                data: results
            });
        } catch (error) {
            next(error)
        }
    }

    findByBranch=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const results=await this.productService.findByBranch(Number(req.params.branchId));
            res.status(200).json({
                message: "Products fetched successfully",
                data: results
            });
        } catch (error) {
            next(error)
        }
    }

    findById=async(req: Request, res: Response, next: NextFunction)=>{
        try {
            const product=await this.productService.findById(Number(req.params.id));
            res.status(200).json({
                message: "Product fetched successfully",
                data: product
            });
        } catch (error) {
            next(error)
        }
    }

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateProductDTO, req.body);
            const branchId = req.query.branchId ? Number(req.query.branchId) : undefined;
            const result = await this.productService.update(
                Number(req.params.id),
                req.user?.userId!,
                req.user?.role! as SystemRole,
                data,
                Number(branchId),
            );
            res.status(200).json({message: "Product updated", ...result});
        } catch (err) {
            next(err);
        }
    }
}
