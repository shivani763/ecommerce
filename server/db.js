import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@localhost:5432/ecommerce",
});

pool.on("error", (error) => {
  console.error("Postgres pool error", error);
});

export default pool;
