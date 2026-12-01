import {Router} from "express";
import {authenticate} from "../../common/auth/guard.js";
import {CustomerAddressController} from "./controller/customer-address.controller.js";
import { container } from "../../common/di/container.js";
import { TOKENS } from "../../common/di/tokens.js";

export const customerAddressRouter = Router();

const customerAddressController = container.resolve<CustomerAddressController>(TOKENS.CustomerAddressController);


customerAddressRouter.get('/', authenticate, customerAddressController.getAll);
customerAddressRouter.post('/', authenticate, customerAddressController.create);
customerAddressRouter.patch('/:addressId', authenticate, customerAddressController.update);
customerAddressRouter.delete('/:addressId', authenticate, customerAddressController.remove);
