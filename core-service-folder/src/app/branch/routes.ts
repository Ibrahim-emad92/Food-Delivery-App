import {Router} from "express"
import { BranchController } from "./controller/branch.controller.js";
import { authenticate } from "../../common/auth/guard.js";
import { container } from "../../common/di/container.js";
import { TOKENS } from "../../common/di/tokens.js";
import { withCache } from "../../common/cache/withCache.js";
import { rbac, requireBranchAccess, requireRestaurantMember } from "../../common/auth/rbac.js";


export const branchRouter=Router();
const branchController = container.resolve<BranchController>(TOKENS.BranchController);

branchRouter.get('/branches/nearby',withCache(), branchController.findNearby);
branchRouter.get('/restaurants/:restaurantId/branches', branchController.findByRestaurant);
branchRouter.post('/restaurants/:restaurantId/branches',
    authenticate,
    requireRestaurantMember('restaurantId'),
    rbac({resource:"core:branch", action:'create'}),
    branchController.create
);
branchRouter.patch('/branches/:id',
    authenticate,
    rbac({resource:"core:branch", action:'update'}),
    branchController.update
);
branchRouter.patch('/branches/:id/status', authenticate, branchController.updateStatus); // system_admin only, checked in service
