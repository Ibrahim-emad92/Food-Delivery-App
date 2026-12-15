import { SystemRole } from "../../app/user/enums.js";
import { NotAuthenticated } from "./errors.js";
import { container } from "../di/container.js";
import { TOKENS } from "../di/tokens.js";
// check for permissions
// system admin bypass this
// restaurant users must have permissions for their role
// router.post('/products', authenticate, rbac({resource:"product",action:"create"}), productController.create)
export function rbac(options) {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                throw NotAuthenticated();
            }
            const { resource, action, allowSystemAdmin = true } = options;
            // System Admin bypass
            if (allowSystemAdmin &&
                req.user.role === SystemRole.SYSTEM_ADMIN) {
                return next();
            }
            // Restaurant user permissions
            if (req.user.role === SystemRole.RESTAURANT_USER) {
                const permissionCacheService = container.resolve(TOKENS.PermissionCacheService);
                const permissions = await permissionCacheService.getPermissions(req.user.restaurantRole);
                if (!permissionCacheService.hasPermission(permissions, resource, action)) {
                    return res.status(403).json({
                        error: "Permission denied",
                    });
                }
                return next();
            }
            return res.status(403).json({
                error: "Permission denied",
            });
        }
        catch (error) {
            next(error);
        }
    };
}
export function requireRestaurantMember(paramName = 'restaurantId') {
    return async (req, res, next) => {
        const restaurantId = parseInt(req.params[paramName]); // req.params.restaurantId
        if (!restaurantId) {
            return res.status(500).json({ "message": "something went wrong" });
        }
        if (Number(req.user?.restaurantId) !== Number(restaurantId)) {
            if (req.user?.role == SystemRole.SYSTEM_ADMIN) {
                next();
            }
            return res.status(403).json({
                error: "Permission denied",
            });
        }
        next();
    };
}
export async function requireBranchAccess(paramName = 'branchId') {
    return async (req, res, next) => {
        if (req.user?.role == SystemRole.SYSTEM_ADMIN) {
            return next();
        }
        // owners have access to all branches
        if (req.user?.restaurantRole == 'owner') {
            return next();
        }
        const branchId = parseInt(req.params[paramName]) || parseInt(req.query[paramName]);
        if (!branchId) {
            // no branch specified, let it pass (some endpoints don't need branch check)
            return next();
        }
        const userBranchIds = req.user?.branchIds || [];
        if (!userBranchIds.includes(branchId)) {
            return res.status(403).json({
                error: "You do not have access to this branch",
            });
        }
        next();
    };
}
{ }
