export class PasswordReset {
    id;
    userId;
    otpHash;
    expiresAt;
    consumedAt;
    createdAt;
    constructor(data) {
        this.id = data.id;
        this.userId = data.userId;
        this.otpHash = data.otpHash;
        this.expiresAt = data.expiresAt;
        this.consumedAt = data.consumedAt;
        this.createdAt = data.createdAt;
    }
    isExpired() {
        return this.expiresAt < new Date();
    }
}
