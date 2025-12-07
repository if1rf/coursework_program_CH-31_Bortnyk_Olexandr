"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const redis_1 = __importDefault(require("../services/redis"));
const router = (0, express_1.Router)();
// Save session as JSON string under key `session:{userId}`
router.post("/save", async (req, res) => {
    const { userId, data } = req.body;
    if (!userId)
        return res.status(400).json({ error: 'userId is required' });
    if (data === undefined)
        return res.status(400).json({ error: 'data is required' });
    try {
        await redis_1.default.set(`session:${String(userId)}`, JSON.stringify(data));
        res.json({ status: "saved" });
    }
    catch (err) {
        console.error("Session save error:", err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
router.get("/:userId", async (req, res) => {
    const userId = req.params.userId;
    try {
        const raw = await redis_1.default.get(`session:${userId}`);
        if (!raw)
            return res.status(404).json({ error: 'Not found' });
        try {
            const parsed = JSON.parse(raw);
            return res.json(parsed);
        }
        catch (e) {
            // fallback: return raw string
            return res.json({ data: raw });
        }
    }
    catch (err) {
        console.error("Session get error:", err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
exports.default = router;
