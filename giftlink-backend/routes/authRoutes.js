import express from "express";
import jwt from "jsonwebtoken";
import { connectToDatabase } from "../models/db.js";

const router = express.Router();

router.post("/login", async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection("users");
    const currentUser = await collection.findOne({ email: req.body.email });
    if (!currentUser) return res.status(401).json({ message: "Invalid credentials" });
    const token = jwt.sign({ email: currentUser.email }, process.env.JWT_SECRET || "giftlink-secret");
    res.json({ token, user: currentUser });
  } catch (error) {
    next(error);
  }
});

export default router;
