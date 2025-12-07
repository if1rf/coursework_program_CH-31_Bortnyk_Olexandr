import { Router, Request, Response } from "express";
import redis from "../services/redis";

const router = Router();

router.post("/update", async (req: Request, res: Response) => {
  const { userId, score } = req.body;
  if (userId === undefined || score === undefined) {
    return res.status(400).json({ error: 'userId and score are required' });
  }

  const parsedScore = Number(score);
  if (Number.isNaN(parsedScore)) {
    return res.status(400).json({ error: 'score must be a number' });
  }

  try {
    await redis.zAdd("leaderboard", [{ score: parsedScore, value: String(userId) }]);
    res.json({ status: "updated" });
  } catch (err) {
    console.error("Leaderboard update error:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get("/top", async (_req: Request, res: Response) => {
  try {
    const top = await redis.zRangeWithScores("leaderboard", 0, 9, { REV: true });
    res.json(top);
  } catch (err) {
    console.error("Leaderboard top error:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;