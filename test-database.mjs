import { query } from "./src/lib/database.js";

async function testDatabase() {
  try {
    console.log("Connecting to CloudWise database...");

    const result = await query("SELECT NOW() AS current_time");

    console.log("Database Connected Successfully!");

    console.log("Database Server Time:", result.rows[0].current_time);

    const version = await query("SELECT version()");

    console.log("PostgreSQL Version:", version.rows[0].version);
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
  } finally {
    process.exit(0);
  }
}

testDatabase();
