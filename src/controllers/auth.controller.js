import { registerSchema } from "../validators/auth.schema.js";
import { registerUser } from "../services/auth.service.js";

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
