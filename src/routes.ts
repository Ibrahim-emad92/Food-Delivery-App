import {Router} from "express";
import {authRouter} from "./app/auth/routes.js";
import {userRouter} from "./app/user/routes.js"
import {customerAddressRouter} from "./app/customer-address/routes.js"
import {restaurantRouter} from "./app/restaurant/routes.js"
import { branchRouter } from "./app/branch/routes.js";
import {productRouter} from "./app/product/routes.js"
export const routes = Router();

routes.use('/auth', authRouter);
routes.use('/user',userRouter);
routes.use('/customer/addresses',customerAddressRouter);
routes.use('/restaurant',restaurantRouter);
routes.use('/',branchRouter)
routes.use('/',productRouter);