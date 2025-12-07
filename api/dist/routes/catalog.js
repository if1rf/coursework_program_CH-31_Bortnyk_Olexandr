"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongo_1 = require("../services/mongo");
const router = (0, express_1.Router)(); // Create a new router instance
router.get("/", async (_req, res) => {
    try {
        const coll = await (0, mongo_1.getProductsCollection)();
        const docs = await coll.find().limit(50).toArray();
        res.json(docs);
    }
    catch (err) {
        console.error("Catalog GET / error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id))
        return res.status(400).json({ error: "Invalid id" });
    try {
        const coll = await (0, mongo_1.getProductsCollection)();
        const doc = await coll.findOne({ id });
        if (!doc)
            return res.status(404).json({ error: "Not found" });
        res.json(doc);
    }
    catch (err) {
        console.error("Catalog GET /:id error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router; // Export the router to be used in other parts of the application
