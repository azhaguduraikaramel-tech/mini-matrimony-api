import app from "./app.js";
import { env } from "./config/env.js";
import pool from "./config/db.js";

const [rows] = await pool.query("SELECT 1 + 1 AS sum");
console.log(rows);

app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
});
