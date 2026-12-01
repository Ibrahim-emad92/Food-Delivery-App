import {Router} from "express";
import {RestaurantController} from "./controller/restaurant.controller.js";
import { authenticate } from "../../common/auth/guard.js";
import { rbac, requireRestaurantMember } from "../../common/auth/rbac.js";
import { TOKENS } from "../../common/di/tokens.js";
import { container } from "tsyringe";

export const restaurantRouter = Router();
const restaurantController = container.resolve<RestaurantController>(TOKENS.RestaurantController);

restaurantRouter.get('/', restaurantController.getAll);
restaurantRouter.get('/:id', restaurantController.getById);
restaurantRouter.post('/', authenticate, restaurantController.create); // system_admin only, checked in service
restaurantRouter.patch('/:id',
    authenticate,
    requireRestaurantMember('id'),
    rbac({resource:"core:restaurant", action:'update'}),
    restaurantController.update
);
restaurantRouter.patch('/:id/status', authenticate, restaurantController.updateStatus); 
