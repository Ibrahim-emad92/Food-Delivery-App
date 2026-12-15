import {NextFunction, Request, Response} from "express";
import {CustomerAddressService} from "../service/customer-address.service.js";
import {validateBody} from "../../../common/validation/validate.js";
import {CreateAddressDTO, UpdateAddressDTO} from "../dto/customer-address.dto.js";
import { ErrorID } from "../error.js";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens.js";

@injectable()
export class CustomerAddressController {
    constructor(@inject(TOKENS.CustomerAddressService) private readonly customerAddressService: CustomerAddressService) {}

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const addresses = await this.customerAddressService.getByUserId(req.user?.userId!);
            res.status(200).json({data: addresses});
        } catch (err) {
            next(err);
        }
    }

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(CreateAddressDTO, req.body);
            const address = await this.customerAddressService.create(req.user?.userId!, data);
            res.status(201).json({message: "Address added", address});
        } catch (err) {
            next(err);
        }
    }

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const addressId = Number(req.params.addressId);
            if (isNaN(addressId)){
                throw ErrorID();
            }
            const data = await validateBody(UpdateAddressDTO, req.body);
            const address = await this.customerAddressService.update(req.user?.userId!, addressId, data);
            res.status(200).json({message: "Address updated", address});
        } catch (err) {
            next(err);
        }
    }

    remove = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const addressId = Number(req.params.addressId);
            await this.customerAddressService.remove(req.user?.userId!, addressId);
            res.status(200).json({message: "Address deleted"});
        } catch (err) {
            next(err);
        }
    }
}
