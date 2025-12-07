"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const catalog_1 = __importDefault(require("./routes/catalog"));
const session_1 = __importDefault(require("./routes/session"));
const leaderboard_1 = __importDefault(require("./routes/leaderboard"));
const mongo_1 = require("./services/mongo");
const redis_1 = require("./services/redis");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use("/catalog", catalog_1.default);
app.use("/session", session_1.default);
app.use("/leaderboard", leaderboard_1.default);
app.get("/health", (_req, res) => res.json({ status: "ok" }));
const PORT = Number(process.env.PORT || 3000);
let server = null;
async function start() {
    try {
        await (0, mongo_1.connectMongo)();
        // ensure Redis client is connected (it auto-connects on import)
        server = app.listen(PORT, () => {
            console.log(`API running on http://localhost:${PORT}`);
        });
    }
    catch (err) {
        console.error("Failed to start API:", err);
        process.exit(1);
    }
}
async function shutdown(signal) {
    console.log("Shutting down server", signal || "");
    try {
        if (server && typeof server.close === 'function') {
            await new Promise((resolve) => server.close(() => resolve()));
        }
    }
    catch (err) {
        console.error("Error closing server:", err);
    }
    try {
        await (0, redis_1.closeRedis)();
    }
    catch (err) { /* already logged */ }
    try {
        await (0, mongo_1.closeMongo)();
    }
    catch (err) { /* already logged */ }
    process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
    shutdown('uncaughtException');
});
start();
