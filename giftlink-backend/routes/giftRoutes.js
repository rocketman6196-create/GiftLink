import express from "express";
import { ObjectId } from "mongodb";
import { connectToDatabase } from "../models/db.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const gifts = await db.collection("gifts").find({}).toArray();
    res.json(gifts);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const query = ObjectId.isValid(req.params.id)
      ? { _id: new ObjectId(req.params.id) }
      : { id: req.params.id };
    const gift = await db.collection("gifts").findOne(query);
    if (!gift) return res.status(404).json({ message: "Gift not found" });
    res.json(gift);
  } catch (error) {
    next(error);
  }
});

export default router;
