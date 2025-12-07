"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeRedis = closeRedis;
const redis_1 = require("redis");
const host = process.env.REDIS_HOST || "redis"; // Default host is 'redis' for Docker setup
const port = process.env.REDIS_PORT || "6379"; // Default Redis port
const url = `redis://${host}:${port}`; // Construct Redis URL
const client = (0, redis_1.createClient)({ url }); // Create a new Redis client instance
client.on("connect", () => console.log("Redis: connected to", url)); // Log successful connection
client.on("error", (err) => console.error("Redis error:", err)); // Log Redis errors
(async () => {
    try {
        await client.connect();
    }
    catch (err) {
        console.error("Redis connect failed:", err);
    }
})();
exports.default = client; // Export the Redis client to be used in other parts of the application
async function closeRedis() {
    try {
        // `quit` will attempt a graceful shutdown; `disconnect` is fallback
        if (typeof client.quit === 'function') {
            await client.quit();
        }
        else {
            await client.disconnect();
        }
        console.log("Redis client disconnected");
    }
    catch (err) {
        console.error("Error disconnecting Redis client:", err);
        try {
            await client.disconnect();
        }
        catch (_) { }
    }
}
