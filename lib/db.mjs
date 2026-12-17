import pg from "pg";

const { Pool } = pg;

// One shared pool per server process.
function getPool() {
  if (!globalThis.__arenaDbPool) {
    globalThis.__arenaDbPool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    globalThis.__arenaDbPool.on("error", (error) => {
      console.error("Unexpected database pool error:", error.message);
    });
  }
  return globalThis.__arenaDbPool;
}

function requireDatabaseUrl() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
}

export async function createBooking({
  sport,
  preferredDate,
  timeSlots,
  players,
  name,
}) {
  requireDatabaseUrl();
  const result = await getPool().query(
    `INSERT INTO booking_inquiries (sport, preferred_date, time_slots, players, name)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, sport, preferred_date, time_slots, players, name, created_at`,
    [
      sport,
      preferredDate || null,
      timeSlots || null,
      players || null,
      name || null,
    ]
  );
  return result.rows[0];
}

export async function listBookings(limit = 20) {
  requireDatabaseUrl();
  const result = await getPool().query(
    `SELECT id, sport, preferred_date, time_slots, players, name, created_at
     FROM booking_inquiries
     ORDER BY created_at DESC, id DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export async function closePool() {
  if (!globalThis.__arenaDbPool) return;
  const pool = globalThis.__arenaDbPool;
  globalThis.__arenaDbPool = null;
  await pool.end();
}
