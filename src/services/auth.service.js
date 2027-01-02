import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { createAccessToken, createRefreshToken } from "../utils/tokens.js";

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
        const err = new Error("Invalid email or password");
        err.status = 401;
        throw err;
    }

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    await pool.execute(
        "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))",
        [user.id, refreshToken]
    );

    const { password_hash, ...safeUser } = user;
    return { user: safeUser, accessToken, refreshToken };
}
