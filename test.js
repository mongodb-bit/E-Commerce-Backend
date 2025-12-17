import pool from "./db/pool.js";

async function testConnection() {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log("✅ Database connected successfully!");
    console.log("📅 Server Time:", res.rows[0].now);
  } catch (error) {
    console.error("❌ Database connection failed!");
    console.error(error.message);
  }
}

testConnection();
