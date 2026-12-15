var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString, MinLength } from "class-validator";
import { AddressType } from "../enum.js";
export class CreateAddressDTO {
    label;
    country;
    city;
    street;
    building;
    apartmentNumber;
    type;
    lat;
    lng;
    isDefault;
}
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], CreateAddressDTO.prototype, "label", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], CreateAddressDTO.prototype, "country", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], CreateAddressDTO.prototype, "city", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], CreateAddressDTO.prototype, "street", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateAddressDTO.prototype, "building", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateAddressDTO.prototype, "apartmentNumber", void 0);
__decorate([
    IsEnum(AddressType),
    __metadata("design:type", String)
], CreateAddressDTO.prototype, "type", void 0);
__decorate([
    IsNumber(),
    __metadata("design:type", Number)
], CreateAddressDTO.prototype, "lat", void 0);
__decorate([
    IsNumber(),
    __metadata("design:type", Number)
], CreateAddressDTO.prototype, "lng", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateAddressDTO.prototype, "isDefault", void 0);
export class UpdateAddressDTO {
    label;
    country;
    city;
    street;
    building;
    apartmentNumber;
    type;
    lat;
    lng;
    isDefault;
}
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], UpdateAddressDTO.prototype, "label", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], UpdateAddressDTO.prototype, "country", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], UpdateAddressDTO.prototype, "city", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], UpdateAddressDTO.prototype, "street", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateAddressDTO.prototype, "building", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateAddressDTO.prototype, "apartmentNumber", void 0);
__decorate([
    IsOptional(),
    IsEnum(AddressType),
    __metadata("design:type", String)
], UpdateAddressDTO.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    __metadata("design:type", Number)
], UpdateAddressDTO.prototype, "lat", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    __metadata("design:type", Number)
], UpdateAddressDTO.prototype, "lng", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAddressDTO.prototype, "isDefault", void 0);
