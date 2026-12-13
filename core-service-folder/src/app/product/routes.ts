import {Router} from "express";
import {authenticate} from "../../common/auth/guard.js";
import {ProductController} from "./controller/product.controller.js";
import { container } from "../../common/di/container.js";
import { TOKENS } from "../../common/di/tokens.js";
import { rbac, requireBranchAccess, requireRestaurantMember } from "../../common/auth/rbac.js";

export const productRouter = Router();
const productController = container.resolve<ProductController>(TOKENS.ProductController);

productRouter.get('/restaurants/:restaurantId/categories', productController.findCategories);
productRouter.get('/branches/:branchId/products', productController.findByBranch);
productRouter.get('/products/:id', productController.findById);

productRouter.get('/restaurants/:restaurantId/products',
    authenticate,
    requireRestaurantMember('restaurantId'),
    rbac({resource:"core:product", action:'read'}),
    productController.findByRestaurant
);
productRouter.post('/restaurants/:restaurantId/products',
    authenticate,
    requireRestaurantMember('restaurantId'),
    rbac({resource:"core:product", action:'create'}),
    productController.create
);
productRouter.patch('/products/:id',
    authenticate,
    rbac({resource:"core:product", action:'update'}),
    productController.update
);