import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool, checkDatabase } from "./db.js";
import { runAgent } from "./agent.js";

dotenv.config();
const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",").map(value => value.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  }
}));
app.use(express.json({ limit: "30kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "Real Estate Agent API" }));

app.get("/api/properties", async (_req, res) => {
  try {
    const [properties] = await pool.execute(
      `SELECT id, title, property_type, city, locality, price, bedrooms, bathrooms, area_sqft, status
       FROM properties WHERE status = 'Available' ORDER BY city, price LIMIT 50`
    );
    res.json({ properties });
  } catch (error) {
    res.status(500).json({ error: error.message || "Unable to load properties." });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const incoming = req.body?.messages;
    if (!Array.isArray(incoming) || incoming.length === 0 || incoming.length > 30) {
      return res.status(400).json({ error: "Send between 1 and 30 conversation messages." });
    }
    const messages = incoming.map(message => ({
      role: message?.role,
      content: typeof message?.content === "string" ? message.content.slice(0, 4000) : ""
    }));
    if (messages.some(message => !["user", "assistant"].includes(message.role) || !message.content.trim())) {
      return res.status(400).json({ error: "Each message must have a user/assistant role and text content." });
    }
    if (messages[messages.length - 1].role !== "user") {
      return res.status(400).json({ error: "The latest message must be from the user." });
    }
    const result = await runAgent(messages);
    res.json(result);
  } catch (error) {
    res.status(502).json({ error: error.message || "The agent could not process the request." });
  }
});

const port = Number(process.env.PORT || 5000);
const server = app.listen(port, () => console.log(`Real Estate Agent API listening on port ${port}`));

async function shutdown() {
  server.close();
  await pool.end();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Keep this helper available for quick manual checks during development.
export { checkDatabase };
