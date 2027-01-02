import { Router } from "express";
import auth from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { register, login, refresh, logout } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.get("/me", auth, (req, res) => {
    res.json({ user: req.user });
});

export default router;
