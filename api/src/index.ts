import express from "express";
import catalogRoutes from "./routes/catalog";
import sessionRoutes from "./routes/session";
import leaderboardRoutes from "./routes/leaderboard";
import { connectMongo, closeMongo } from "./services/mongo";
import redisClient, { closeRedis } from "./services/redis";

const app = express();
app.use(express.json());

app.use("/catalog", catalogRoutes);
app.use("/session", sessionRoutes);
app.use("/leaderboard", leaderboardRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

const PORT = Number(process.env.PORT || 3000);

let server: any = null;

async function start(): Promise<void> {
  try {
    await connectMongo();
    // ensure Redis client is connected (it auto-connects on import)
    server = app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start API:", err);
    process.exit(1);
  }
}

async function shutdown(signal?: string) {
  console.log("Shutting down server", signal || "");
  try {
    if (server && typeof server.close === 'function') {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } catch (err) {
    console.error("Error closing server:", err);
  }

  try { await closeRedis(); } catch (err) { /* already logged */ }
  try { await closeMongo(); } catch (err) { /* already logged */ }

  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  shutdown('uncaughtException');
});

start();