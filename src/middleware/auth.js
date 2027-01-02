import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const auth = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authentication required" });
    }

    const token = header.split(" ")[1];

    try {
        req.user = jwt.verify(token, env.jwtAccessSecret);
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }

    next();
};

export default auth;
