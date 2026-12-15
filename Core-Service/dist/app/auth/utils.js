import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../common/config/env.js";
import crypto from "crypto";
export async function hashPassword(password) {
    return bcrypt.hash(password, 10);
}
export function createAccessToken(payload) {
    const option = { expiresIn: env.jwt.accessExpiresIn };
    return jwt.sign(payload, env.jwt.accessSecret, option);
}
export function createRefreshToken(payload) {
    const option = { expiresIn: env.jwt.refreshExpiresIn };
    return jwt.sign(payload, env.jwt.refreshSecret, option);
}
export function verifyAccessToken(token) {
    return jwt.verify(token, env.jwt.accessSecret);
}
export function verifyRefreshToken(token) {
    return jwt.verify(token, env.jwt.refreshSecret);
}
export function comparePassword(passwordInput, hashedPassword) {
    return bcrypt.compare(passwordInput, hashedPassword);
}
export function generateOTP() {
    return crypto.randomInt(100000, 1000000).toString();
}
export function hashOTP(otp) {
    return crypto.createHash("sha256").update(otp).digest("hex");
}
