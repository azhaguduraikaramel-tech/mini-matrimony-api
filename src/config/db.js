import mysql from "mysql2/promise";
import { env } from "./env.js";

const pool = mysql.createPool({
    host: env.dbHost,
    user: env.dbUser,
    password: env.dbPass,
    database: env.dbName,
    allowPublicKeyRetrieval: env.dbHost === "localhost",
    connectionLimit: 10
});

export default pool;
