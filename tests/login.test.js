import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import pool from "../src/config/db.js";

const user = {
    name: "Login User",
    email: "login@example.com",
    password: "password123",
};

const credentials = { email: user.email, password: user.password };

beforeEach(async () => {
    if (process.env.DB_NAME !== "mini_matrimony_test") {
        throw new Error("Not the test database");
    }
    await pool.query("DELETE FROM users");
    await request(app).post("/api/auth/register").send(user);
});

afterAll(async () => {
    await pool.end();
});

describe("POST /api/auth/login", () => {
    it("returns an access token and sets the refresh cookie", async () => {
        const response = await request(app).post("/api/auth/login").send(credentials);

        expect(response.status).toBe(200);
        expect(response.body.accessToken).toBeDefined();
        expect(response.body.refreshToken).toBeUndefined();
        expect(response.headers["set-cookie"][0]).toContain("HttpOnly");
    });

    it("rejects a wrong password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({ ...credentials, password: "wrong-password" });

        expect(response.status).toBe(401);
    });
});

describe("GET /api/auth/me", () => {
    it("allows a valid access token", async () => {
        const login = await request(app).post("/api/auth/login").send(credentials);

        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${login.body.accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.user.role).toBe("user");
    });

    it("rejects a request without a token", async () => {
        const response = await request(app).get("/api/auth/me");

        expect(response.status).toBe(401);
    });
});

describe("refresh and logout", () => {
    it("gives a new access token using the cookie", async () => {
        const agent = request.agent(app);
        await agent.post("/api/auth/login").send(credentials);

        const response = await agent.post("/api/auth/refresh");

        expect(response.status).toBe(200);
        expect(response.body.accessToken).toBeDefined();
    });

    it("rejects the old refresh token after logout", async () => {
        const login = await request(app).post("/api/auth/login").send(credentials);
        const cookie = login.headers["set-cookie"][0].split(";")[0];

        const logout = await request(app).post("/api/auth/logout").set("Cookie", cookie);
        const response = await request(app).post("/api/auth/refresh").set("Cookie", cookie);

        expect(logout.status).toBe(204);
        expect(response.status).toBe(401);
    });
});
