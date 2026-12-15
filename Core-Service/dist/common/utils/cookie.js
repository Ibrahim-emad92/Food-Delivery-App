import { env } from "../config/env.js";
import { toMs } from "./time.js";
export function setAuthCookies(res, accessToken, refreshToken) {
    res.cookie("access_token", accessToken, {
        httpOnly: true,
        secure: env.isProduction,
        maxAge: toMs(1, 'h'),
    });
    res.cookie("refresh_token", refreshToken, {
        httpOnly: true,
        secure: env.isProduction,
        maxAge: toMs(7, 'd'),
        //path: '/api/auth/refresh',
    });
}
