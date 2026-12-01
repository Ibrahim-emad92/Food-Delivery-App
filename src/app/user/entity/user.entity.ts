import { SystemRole } from "../enums.js";

export class User{
    id : number;
    email:string;
    phone:string;
    name:string;
    passwordHash:string;
    systemRole?:SystemRole | string;
    deletedAt:Date;
    createdAt:Date;
    updatedAt:Date;

    constructor(data :Partial<User>){
        this.id=data.id!;
        this.email=data.email!;
        this.phone=data.phone!;
        this.name=data.name!;
        this.passwordHash=data.passwordHash!;
        this.systemRole=data.systemRole!;
        this.deletedAt=data.deletedAt!;
        this.createdAt=data.createdAt!;
        this.updatedAt=data.updatedAt!;
    }
}