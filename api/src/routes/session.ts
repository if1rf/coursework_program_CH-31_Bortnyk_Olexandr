import { Router, Request, Response } from "express";
import redis from "../services/redis";

const router = Router();

// Save session as JSON string under key `session:{userId}`
router.post("/save", async (req: Request, res: Response) => {
  const { userId, data } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId is required' });
  if (data === undefined) return res.status(400).json({ error: 'data is required' });

  try {
    await redis.set(`session:${String(userId)}`, JSON.stringify(data));
    res.json({ status: "saved" });
  } catch (err) {
    console.error("Session save error:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get("/:userId", async (req: Request, res: Response) => {
  const userId = req.params.userId;
  try {
    const raw = await redis.get(`session:${userId}`);
    if (!raw) return res.status(404).json({ error: 'Not found' });
    try {
      const parsed = JSON.parse(raw);
      return res.json(parsed);
    } catch (e) {
      // fallback: return raw string
      return res.json({ data: raw });
    }
  } catch (err) {
    console.error("Session get error:", err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;