import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import pool from "../src/config/db.js";

const newUser = {
    name: "Test User",
    email: "test@example.com",
    password: "password123",
};

beforeEach(async () => {
    if (process.env.DB_NAME !== "mini_matrimony_test") {
        throw new Error("Not the test database");
    }
    await pool.query("DELETE FROM users");
});

afterAll(async () => {
    await pool.end();
});

describe("POST /api/auth/register", () => {
    it("creates a new user", async () => {
        const response = await request(app).post("/api/auth/register").send(newUser);

        expect(response.status).toBe(201);
        expect(response.body.user.email).toBe(newUser.email);
        expect(response.body.user.password_hash).toBeUndefined();
    });

    it("rejects an email that already exists", async () => {
        await request(app).post("/api/auth/register").send(newUser);
        const response = await request(app).post("/api/auth/register").send(newUser);

        expect(response.status).toBe(409);
    });

    it("rejects an invalid email", async () => {
        const response = await request(app).post("/api/auth/register").send({ ...newUser, email: "rohit" });
        expect(response.status).toBe(400);
    });
});
