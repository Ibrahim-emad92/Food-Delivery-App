var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { AddressNotFoundError } from "../error.js";
import { findAddressesByUserId, findAddressById, createAddress, updateAddress, deleteAddress, clearDefaultByUserId, } from "../repository/customer-address.repo.js";
import { injectable } from "tsyringe";
function toResponse(address) {
    return {
        id: address.id,
        label: address.label,
        country: address.country,
        city: address.city,
        street: address.street,
        building: address.building,
        apartmentNumber: address.apartmentNumber,
        type: address.type,
        lat: address.lat,
        lng: address.lng,
        isDefault: address.isDefault,
    };
}
let CustomerAddressService = class CustomerAddressService {
    getByUserId = async (userId) => {
        const addresses = await findAddressesByUserId(userId);
        return addresses.map(toResponse);
    };
    create = async (userId, data) => {
        if (data.isDefault) {
            await clearDefaultByUserId(userId);
        }
        const address = await createAddress({ userId, ...data });
        return toResponse(address);
    };
    update = async (userId, addressId, data) => {
        const existing = await findAddressById(addressId);
        if (!existing) {
            throw AddressNotFoundError();
        }
        if (data.isDefault) {
            await clearDefaultByUserId(userId);
        }
        const updated = await updateAddress(addressId, data);
        return toResponse(updated);
    };
    remove = async (userId, addressId) => {
        const existing = await findAddressById(addressId);
        if (!existing) {
            throw AddressNotFoundError();
        }
        await deleteAddress(addressId);
    };
};
CustomerAddressService = __decorate([
    injectable()
], CustomerAddressService);
export { CustomerAddressService };
