import { Router, Request, Response } from "express";
import { getProductsCollection } from "../services/mongo";

const router = Router();  // Create a new router instance

router.get("/", async (_req: Request, res: Response) => {   // Handle GET requests to the root path
  try {
    const coll = await getProductsCollection();
    const docs = await coll.find().limit(50).toArray();
    res.json(docs);
  } catch (err) {
    console.error("Catalog GET / error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {   // Handle GET requests to the path with an id parameter
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  try {
    const coll = await getProductsCollection();
    const doc = await coll.findOne({ id });
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) {
    console.error("Catalog GET /:id error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Allow inserting a product (used by benchmarks/testing)
router.post("/", async (req: Request, res: Response) => {
  const body = req.body;
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Invalid body' });

  // Basic validation: require id and name
  const id = Number(body.id);
  const name = body.name && String(body.name);
  if (Number.isNaN(id) || !name) return res.status(400).json({ error: 'id and name are required' });

  try {
    const coll = await getProductsCollection();
    await coll.insertOne(body);
    res.status(201).json({ status: 'inserted', id });
  } catch (err) {
    console.error('Catalog insert error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;  // Export the router to be used in other parts of the application