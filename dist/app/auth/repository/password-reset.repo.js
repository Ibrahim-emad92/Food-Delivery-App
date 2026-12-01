import { db } from "../../../common/knex/knex.js";
import { PasswordReset } from "../entity/password-reset.entity.js";
const PASSWORD_RESET_COLUMNS = ['id', 'user_id', 'otp_hash', 'expires_at', 'consumed_at', 'created_at'];
function toEntity(row) {
    return new PasswordReset({
        id: row.id,
        userId: row.user_id,
        otpHash: row.otp_hash,
        expiresAt: row.expires_at,
        consumedAt: row.consumed_at,
        createdAt: row.created_at,
    });
}
export async function createPasswordReset(passwordReset) {
    await db("password_resets").insert({
        user_id: passwordReset.userId,
        otp_hash: passwordReset.otpHash,
        expires_at: passwordReset.expiresAt,
        created_at: passwordReset.createdAt
    });
}
