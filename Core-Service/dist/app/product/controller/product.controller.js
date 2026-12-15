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
import { ProductService } from "../service/product.service.js";
import { CreateProductDTO, UpdateProductDTO } from "../dto/product.dto.js";
import { validateBody } from "../../../common/validation/validate.js";
import { TOKENS } from "../../../common/di/tokens.js";
import { inject, injectable } from "tsyringe";
let ProductController = class ProductController {
    productService;
    constructor(productService) {
        this.productService = productService;
    }
    create = async (req, res, next) => {
        try {
            const data = await validateBody(CreateProductDTO, req.body);
            const product = await this.productService.create(Number(req.params.restaurantId), req.user?.userId, req.user?.role, data);
            res.status(201).json({
                message: "Product created successfully",
                data: product
            });
        }
        catch (error) {
            next(error);
        }
    };
    findByRestaurant = async (req, res, next) => {
        try {
            const results = await this.productService.findByRestaurant(Number(req.params.restaurantId), req.user?.userId, req.user?.role);
            res.status(200).json({
                message: "Products fetched successfully",
                data: results
            });
        }
        catch (error) {
            next(error);
        }
    };
    findCategories = async (req, res, next) => {
        try {
            const results = await this.productService.findCategories(Number(req.params.restaurantId));
            res.status(200).json({
                message: "Categories fetched successfully",
                data: results
            });
        }
        catch (error) {
            next(error);
        }
    };
    findByBranch = async (req, res, next) => {
        try {
            const results = await this.productService.findByBranch(Number(req.params.branchId));
            res.status(200).json({
                message: "Products fetched successfully",
                data: results
            });
        }
        catch (error) {
            next(error);
        }
    };
    findById = async (req, res, next) => {
        try {
            const product = await this.productService.findById(Number(req.params.id));
            res.status(200).json({
                message: "Product fetched successfully",
                data: product
            });
        }
        catch (error) {
            next(error);
        }
    };
    update = async (req, res, next) => {
        try {
            const data = await validateBody(UpdateProductDTO, req.body);
            const branchId = req.query.branchId ? Number(req.query.branchId) : undefined;
            const result = await this.productService.update(Number(req.params.id), req.user?.userId, req.user?.role, data, Number(branchId));
            res.status(200).json({ message: "Product updated", ...result });
        }
        catch (err) {
            next(err);
        }
    };
};
ProductController = __decorate([
    injectable(),
    __param(0, inject(TOKENS.ProductService)),
    __metadata("design:paramtypes", [ProductService])
], ProductController);
export { ProductController };
