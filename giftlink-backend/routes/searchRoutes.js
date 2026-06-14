import express from "express";
import { connectToDatabase } from "../models/db.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const query = {};
    if (req.query.category) {
      query.category = { $regex: req.query.category, $options: "i" };
    }
    if (req.query.condition) {
      query.condition = { $regex: req.query.condition, $options: "i" };
    }
    if (req.query.searchText) {
      query.$or = [
        { name: { $regex: req.query.searchText, $options: "i" } },
        { description: { $regex: req.query.searchText, $options: "i" } }
      ];
    }
    const gifts = await db.collection("gifts").find(query).toArray();
    res.json(gifts);
  } catch (error) {
    next(error);
  }
});

export default router;
