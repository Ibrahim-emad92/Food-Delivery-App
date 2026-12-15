import {UserNotFoundError} from "../error.js";
import {findUserById, findUserExistsByEmailOrPhone, updateUser , createUser as createUserRepo} from "../repository/user.repo.js";
import {UpdateUserDTO} from "../dto/user.dto.js";
import { SystemRole } from "../enums.js";
import { Knex } from "knex";
import { UserAlreadyExistsError } from "../../auth/error.js";
import { hashPassword } from "../../auth/utils.js";
import { User } from "../entity/user.entity.js";
import { injectable } from "tsyringe";

export interface CreateUserData {
    email: string;
    phone: string;
    name: string;
    password: string;
    systemRole: SystemRole;
}

@injectable()
export class UserService {
    create = async (data: CreateUserData, trx?: Knex | Knex.Transaction): Promise<User> => {
        const existing = await findUserExistsByEmailOrPhone(data.email, data.phone);
        if (existing) {
            throw UserAlreadyExistsError();
        }
        const hashedPassword = data.password ? await hashPassword(data.password) : '';
        const now = new Date();
        return createUserRepo({
            email: data.email,
            phone: data.phone,
            name: data.name,
            passwordHash: hashedPassword,
            systemRole: data.systemRole,
            createdAt: now,
            updatedAt: now,
        }, trx);
    }

    getByUserId = async (userId:number) => {
        const user = await findUserById(userId);
        if(!user) {
            throw UserNotFoundError
        }
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            systemRole: user.systemRole,
        }
    }

    updateProfile = async (userId: number, data: UpdateUserDTO) => {
        const user = await findUserById(userId);
        if (!user) {
            throw UserNotFoundError;
        }
        const updated = await updateUser(userId, data);
        return {
            id: updated.id,
            email: updated.email,
            name: updated.name,
            phone: updated.phone,
            systemRole: updated.systemRole,
        };
    }
}
