import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
    res.status(200).json({ status: "Ok" })
});

app.use("/api/auth", authRoutes);

app.use(errorHandler);

export default app;