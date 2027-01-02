import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function createAccessToken(user) {
    return jwt.sign(
        { userId: user.id, role: user.role },
        env.jwtAccessSecret,
        { expiresIn: "15m" }
    );
}

export function createRefreshToken(user) {
    return jwt.sign(
        { userId: user.id },
        env.jwtRefreshSecret,
        { expiresIn: "7d" }
    );
}

export function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}
