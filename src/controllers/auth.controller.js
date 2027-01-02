import { registerSchema, loginSchema } from "../validators/auth.schema.js";
import { registerUser, loginUser } from "../services/auth.service.js";

export async function register(req, res) {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            message: "Invalid input",
            errors: result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        });
    }

    const user = await registerUser(result.data);

    res.status(201).json({ user });
}

export async function login(req, res) {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({ message: "Invalid input" });
    }

    const { user, accessToken, refreshToken } = await loginUser(result.data);

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/api/auth",
    });

    res.status(200).json({ user, accessToken });
}
