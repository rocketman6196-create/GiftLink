import express from "express";
import cors from "cors";
import giftRoutes from "./routes/giftRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/gifts/search", searchRoutes);
app.use("/api/gifts", giftRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({ service: "giftlink-backend" });
});

app.listen(process.env.PORT || 3060, () => {
  console.log(`GiftLink backend running on port ${process.env.PORT || 3060}`);
});
