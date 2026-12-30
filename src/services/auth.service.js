import bcrypt from "bcrypt";
import pool from "../config/db.js";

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
