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
import { ProductNotFoundError } from "../errors.js";
import { createCategory, findCategoriesByRestaurant, findCategoryByName } from "../repository/category.repo.js";
import { updateBranchDetails } from "../repository/product-branch-details.repo.js";
import { createProduct, findProductById, findProductsByBranch, findProductsByRestaurant, updateProduct } from "../repository/product.repo.js";
let ProductService = class ProductService {
    create = async (restaurantId, userId, userRole, data) => {
        const restaurant = await findRestaurantById(restaurantId);
        if (!restaurant)
            throw RestaurantNotFoundError();
        if (userRole !== SystemRole.SYSTEM_ADMIN && Number(restaurant.ownerId) !== Number(userId))
            throw UnAuthorisedError();
        let categoryId = null;
        if (data.categoryName) {
            let category = await findCategoryByName(restaurantId, data.categoryName);
            if (!category)
                category = await createCategory(restaurantId, data.categoryName);
            categoryId = category.id;
        }
        return await createProduct({
            name: data.name,
            description: data.description,
            imageUrl: data.imageUrl,
            restaurantId: restaurant.id,
            categoryId: categoryId,
        });
    };
    findByRestaurant = async (restaurantId, userId, userRole) => {
        const restaurant = await findRestaurantById(restaurantId);
        if (!restaurant)
            throw RestaurantNotFoundError;
        if (userRole !== SystemRole.SYSTEM_ADMIN && Number(restaurant.ownerId) !== Number(userId)) {
            throw UnAuthorisedError;
        }
        return await findProductsByRestaurant(restaurantId);
    };
    findCategories = async (restaurantId) => {
        return await findCategoriesByRestaurant(restaurantId);
    };
    findByBranch = async (branchId) => {
        return await findProductsByBranch(branchId);
    };
    findById = async (id) => {
        const product = await findProductById(id);
        if (!product) {
            throw ProductNotFoundError();
        }
        return product;
    };
    update = async (productId, userId, userRole, data, branchId) => {
        const product = await findProductById(productId);
        if (!product)
            throw ProductNotFoundError();
        const restaurant = await findRestaurantById(product.restaurantId);
        if (!restaurant)
            throw RestaurantNotFoundError();
        if (userRole !== SystemRole.SYSTEM_ADMIN && Number(restaurant.ownerId) !== Number(userId))
            throw UnAuthorisedError();
        let categoryId = undefined;
        if (data.categoryName) {
            let category = await findCategoryByName(product.restaurantId, data.categoryName);
            if (!category) {
                category = await createCategory(product.restaurantId, data.categoryName);
            }
            categoryId = category.id;
        }
        const updatedProduct = await updateProduct(productId, {
            name: data.name,
            description: data.description,
            imageUrl: data.imageUrl,
            categoryId
        });
        let branchDetails;
        if (branchId && (data.price !== undefined || data.stock !== undefined || data.isAvailable !== undefined)) {
            branchDetails = await updateBranchDetails(branchId, productId, {
                price: data.price,
                stock: data.stock,
                isAvailable: data.isAvailable,
            });
        }
        return {
            product: updatedProduct, branchDetails
        };
    };
};
ProductService = __decorate([
    injectable()
], ProductService);
export { ProductService };
