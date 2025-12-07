"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const redis_1 = __importDefault(require("../services/redis"));
const router = (0, express_1.Router)();
router.post("/update", async (req, res) => {
    const { userId, score } = req.body;
    if (userId === undefined || score === undefined) {
        return res.status(400).json({ error: 'userId and score are required' });
    }
    const parsedScore = Number(score);
    if (Number.isNaN(parsedScore)) {
        return res.status(400).json({ error: 'score must be a number' });
    }
    try {
        await redis_1.default.zAdd("leaderboard", [{ score: parsedScore, value: String(userId) }]);
        res.json({ status: "updated" });
    }
    catch (err) {
        console.error("Leaderboard update error:", err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
router.get("/top", async (_req, res) => {
    try {
        const top = await redis_1.default.zRangeWithScores("leaderboard", 0, 9, { REV: true });
        res.json(top);
    }
    catch (err) {
        console.error("Leaderboard top error:", err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
exports.default = router;
