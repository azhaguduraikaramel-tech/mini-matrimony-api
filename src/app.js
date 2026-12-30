import express from "express";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({ status: "Ok" })
});

app.use(errorHandler);

export default app;