import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createBooking, listBookings } from "./lib/db.mjs";

try {
  process.loadEnvFile();
} catch {
  // .env is optional when the process receives its environment another way.
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8080;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon",
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) {
      throw new Error("Request body is too large");
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw.trim()) return {};
  return JSON.parse(raw);
}

function validateBooking(body) {
  const errors = [];
  const sport = typeof body.sport === "string" ? body.sport.trim() : "";
  const preferredDate =
    typeof body.preferredDate === "string" ? body.preferredDate.trim() : "";
  const timeSlots = typeof body.timeSlots === "string" ? body.timeSlots.trim() : "";
  const players = typeof body.players === "string" ? body.players.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!sport) {
    errors.push("Sport or service is required");
  } else if (sport.length > 120) {
    errors.push("Sport or service is too long");
  }

  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    errors.push("Preferred date must be in YYYY-MM-DD format");
  }

  if (timeSlots.length > 500) errors.push("Time slots are too long");
  if (players.length > 120) errors.push("Players value is too long");
  if (name.length > 120) errors.push("Name is too long");

  return {
    errors,
    booking: { sport, preferredDate, timeSlots, players, name },
  };
}

async function handleApi(req, res, pathname) {
  if (pathname === "/api/bookings" && req.method === "GET") {
    try {
      const bookings = await listBookings();
      return sendJson(res, 200, { bookings });
    } catch (error) {
      console.error("Error loading bookings:", error.message);
      return sendJson(res, 500, { error: "Could not load booking inquiries" });
    }
  }

  if (pathname === "/api/bookings" && req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON body" });
    }

    const { errors, booking } = validateBooking(body);
    if (errors.length) {
      return sendJson(res, 400, { error: errors.join(". ") });
    }

    try {
      const saved = await createBooking(booking);
      return sendJson(res, 201, { booking: saved });
    } catch (error) {
      console.error("Error saving booking:", error.message);
      return sendJson(res, 500, { error: "Could not save booking inquiry" });
    }
  }

  if (pathname.startsWith("/api/")) {
    return sendJson(res, 404, { error: "Not found" });
  }
  return false;
}

async function serveStatic(req, res, pathname) {
  const relativePath = pathname === "/" ? "/index.html" : pathname;
  if (relativePath.includes("\0")) {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  const resolved = path.resolve(__dirname, "." + relativePath);
  if (resolved !== __dirname && !resolved.startsWith(__dirname + path.sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  const relative = path.relative(__dirname, resolved);
  if (relative.split(path.sep).some((part) => part.startsWith(".") || part === "node_modules")) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext];
  if (!contentType) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  try {
    const file = await fs.readFile(resolved);
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": file.length,
    });
    if (req.method === "HEAD") {
      res.end();
    } else {
      res.end(file);
    }
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    if (pathname === "/api/bookings" || pathname.startsWith("/api/")) {
      const handled = await handleApi(req, res, pathname);
      if (handled !== false) return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD, POST" });
      res.end("Method not allowed");
      return;
    }
    await serveStatic(req, res, pathname);
  } catch (error) {
    console.error("Server error:", error.message);
    if (!res.headersSent) sendJson(res, 500, { error: "Internal server error" });
    else res.end();
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Universal Fitness & Sport Arena server listening on port ${PORT}`);
});
