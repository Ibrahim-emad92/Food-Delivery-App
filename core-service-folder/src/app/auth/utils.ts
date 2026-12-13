import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../common/config/env.js"
import crypto from "crypto";

export interface JwtPayload {
    userId: number;
    email: string;
    role: string | undefined;
    restaurantId?: number;
    restaurantRole?: string;
    branchIds?: number[];
}

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

export function createAccessToken(payload: JwtPayload): string {
    const option: SignOptions = { expiresIn: env.jwt.accessExpiresIn as any }
    return jwt.sign(payload, env.jwt.accessSecret, option);
}

export function createRefreshToken(payload: JwtPayload): string {
    const option: SignOptions = { expiresIn: env.jwt.refreshExpiresIn as any }
    return jwt.sign(payload, env.jwt.refreshSecret, option);
}

export function verifyAccessToken(token: string): JwtPayload {
    return jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
    return jwt.verify(token, env.jwt.refreshSecret) as JwtPayload;
}

export function comparePassword(passwordInput: string, hashedPassword: string) {
    return bcrypt.compare(passwordInput, hashedPassword);
}


export function generateOTP(): string {
    return crypto.randomInt(100000, 1000000).toString();
}

export function hashOTP(otp: string) {
    return crypto.createHash("sha256").update(otp).digest("hex");
}