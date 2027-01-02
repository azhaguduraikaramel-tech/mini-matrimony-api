import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import pool from "../config/db.js";
import { isLocked, recordFailure, clearFailures } from "../utils/loginLockout.js";
import { createAccessToken, createRefreshToken, hashToken } from "../utils/tokens.js";

const DUMMY_HASH = await bcrypt.hash("dummy-password", 10);

export async function registerUser({ name, email, password }) {
    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const [result] = await pool.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            [name, email, passwordHash]
        );

        return { id: result.insertId, name, email };
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            const err = new Error("Email already registered");
            err.status = 409;
            throw err;
        }
        throw error;
    }
}

export async function loginUser({ email, password }) {
    if (isLocked(email)) {
        const err = new Error("Account temporarily locked, try again later");
        err.status = 429;
        throw err;
    }

    const [rows] = await pool.execute(
        "SELECT id, name, email, password_hash, role FROM users WHERE email = ?",
        [email]
    );
    const user = rows[0];

    const passwordOk = await bcrypt.compare(
        password,
        user ? user.password_hash : DUMMY_HASH
    );

    if (!user || !passwordOk) {
        recordFailure(email);
        const err = new Error("Invalid email or password");
        err.status = 401;
        throw err;
    }

    clearFailures(email);

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    await pool.execute(
        "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))",
        [user.id, hashToken(refreshToken)]
    );

    const { password_hash, ...safeUser } = user;
    return { user: safeUser, accessToken, refreshToken };
}

function sessionExpired() {
    const err = new Error("Session expired, please log in again");
    err.status = 401;
    return err;
}

export async function refreshAccessToken(refreshToken) {
    let payload;
    try {
        payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
    } catch {
        throw sessionExpired();
    }

    const [rows] = await pool.execute(
        `SELECT u.id, u.role
           FROM refresh_tokens rt
           JOIN users u ON u.id = rt.user_id
          WHERE rt.token = ? AND rt.user_id = ? AND rt.expires_at > NOW()`,
        [hashToken(refreshToken), payload.userId]
    );

    if (!rows[0]) {
        throw sessionExpired();
    }

    return createAccessToken(rows[0]);
}

export async function logoutUser(refreshToken) {
    await pool.execute(
        "DELETE FROM refresh_tokens WHERE token = ?",
        [hashToken(refreshToken)]
    );
}
