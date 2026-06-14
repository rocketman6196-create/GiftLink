import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAuth, signToken } from "./auth.js";
import {
  addComment,
  createListing,
  createUser,
  findListingById,
  findUserByEmail,
  listListings,
  publicUser,
  updateUser
} from "./store.js";
import { analyzeSentiment } from "./sentiment.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "..", "public");

app.use(helmet());
const allowedOrigins = new Set([
  process.env.CLIENT_ORIGIN || "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5173"
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  location: z.string().optional(),
  bio: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const listingSchema = z.object({
  title: z.string().min(3),
  category: z.string().min(2),
  condition: z.string().min(2),
  location: z.string().min(2),
  image: z.string().url(),
  description: z.string().min(10)
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "giftlink-api" });
});

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const payload = registerSchema.parse(req.body);
    const user = await createUser(payload);
    res.status(201).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const payload = loginSchema.parse(req.body);
    const user = await findUserByEmail(payload.email);
    if (!user || !(await bcrypt.compare(payload.password, user.passwordHash))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    res.json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/profile", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.put("/api/profile", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2),
      location: z.string().optional(),
      bio: z.string().optional()
    });
    const user = await updateUser(req.user.id, schema.parse(req.body));
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/listings", async (req, res) => {
  const listings = await listListings(req.query);
  res.json({ listings });
});

app.post("/api/listings", requireAuth, async (req, res, next) => {
  try {
    const listing = await createListing(req.user.id, listingSchema.parse(req.body));
    res.status(201).json({ listing });
  } catch (error) {
    next(error);
  }
});

app.get("/api/listings/:id", async (req, res) => {
  const listing = await findListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found." });
  res.json({ listing });
});

app.post("/api/listings/:id/comments", requireAuth, async (req, res, next) => {
  try {
    const { text } = z.object({ text: z.string().min(2) }).parse(req.body);
    const comment = await addComment(req.params.id, req.user.name, text, analyzeSentiment(text));
    if (!comment) return res.status(404).json({ error: "Listing not found." });
    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
});

app.post("/api/sentiment", (req, res, next) => {
  try {
    const { text } = z.object({ text: z.string().min(1) }).parse(req.body);
    res.json({ sentiment: analyzeSentiment(text) });
  } catch (error) {
    next(error);
  }
});

app.use(express.static(publicDir));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(publicDir, "index.html"), (error) => {
    if (error) next();
  });
});

app.use((error, req, res, next) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({ error: "Validation failed.", details: error.flatten() });
  }
  res.status(error.status || 500).json({ error: error.message || "Server error." });
});

export default app;
