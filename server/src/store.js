import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { nanoid } from "nanoid";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, "..", "data", "giftlink.json");
const useMongo = Boolean(process.env.MONGODB_URI);

const commentSchema = new mongoose.Schema({
  id: String,
  user: String,
  text: String,
  sentiment: String
}, { _id: false });

const userSchema = new mongoose.Schema({
  _id: String,
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  location: String,
  bio: String
}, { versionKey: false });

const listingSchema = new mongoose.Schema({
  _id: String,
  title: String,
  category: String,
  condition: String,
  location: String,
  image: String,
  description: String,
  ownerId: String,
  comments: [commentSchema],
  createdAt: String
}, { versionKey: false });

const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
const ListingModel = mongoose.models.Listing || mongoose.model("Listing", listingSchema);

const seedListings = [
  {
    id: "lamp-001",
    title: "Walnut floor lamp",
    category: "Decor",
    condition: "Good",
    location: "Brooklyn, NY",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80",
    description: "A warm standing lamp with a linen shade. Works perfectly and fits small apartments.",
    ownerId: "seed-user",
    comments: [
      { id: "c1", user: "Maya", text: "Looks well cared for and easy to reuse.", sentiment: "positive" }
    ],
    createdAt: "2026-01-10T12:00:00.000Z"
  },
  {
    id: "chair-002",
    title: "Pair of dining chairs",
    category: "Furniture",
    condition: "Fair",
    location: "Jersey City, NJ",
    image: "https://images.unsplash.com/photo-1519947486511-46149fa0a254?auto=format&fit=crop&w=1200&q=80",
    description: "Two sturdy chairs with surface scratches. Great for a project table or breakfast nook.",
    ownerId: "seed-user",
    comments: [],
    createdAt: "2026-01-11T12:00:00.000Z"
  },
  {
    id: "mugs-003",
    title: "Ceramic mug set",
    category: "Kitchen",
    condition: "Like new",
    location: "Queens, NY",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=80",
    description: "Six mixed handmade mugs, no chips, available for porch pickup.",
    ownerId: "seed-user",
    comments: [],
    createdAt: "2026-01-12T12:00:00.000Z"
  }
];

const defaultData = {
  users: [
    {
      id: "seed-user",
      name: "GiftLink Team",
      email: "demo@giftlink.local",
      passwordHash: bcrypt.hashSync("password123", 10),
      location: "New York, NY",
      bio: "Demo account for reviewing the GiftLink project."
    }
  ],
  listings: seedListings
};

let mongoReady;

function normalize(doc) {
  if (!doc) return null;
  const plain = doc.toObject ? doc.toObject() : doc;
  const { _id, ...rest } = plain;
  return { id: _id, ...rest };
}

async function ensureMongo() {
  if (!useMongo) return;
  if (!mongoReady) {
    mongoReady = mongoose.connect(process.env.MONGODB_URI).then(async () => {
      const userCount = await UserModel.countDocuments();
      if (userCount === 0) {
        await UserModel.create(defaultData.users.map(({ id, ...user }) => ({ _id: id, ...user })));
      }
      const listingCount = await ListingModel.countDocuments();
      if (listingCount === 0) {
        await ListingModel.create(defaultData.listings.map(({ id, ...listing }) => ({ _id: id, ...listing })));
      }
    });
  }
  await mongoReady;
}

async function ensureData() {
  try {
    await fs.access(dataFile);
  } catch {
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(defaultData, null, 2));
  }
}

async function readData() {
  await ensureData();
  return JSON.parse(await fs.readFile(dataFile, "utf8"));
}

async function writeData(data) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(data, null, 2));
}

export async function findUserByEmail(email) {
  if (useMongo) {
    await ensureMongo();
    return normalize(await UserModel.findOne({ email: new RegExp(`^${email}$`, "i") }).lean());
  }
  const data = await readData();
  return data.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function findUserById(id) {
  if (useMongo) {
    await ensureMongo();
    return normalize(await UserModel.findById(id).lean());
  }
  const data = await readData();
  return data.users.find((user) => user.id === id) || null;
}

export async function createUser({ name, email, password, location = "", bio = "" }) {
  if (useMongo) {
    await ensureMongo();
    const existing = await UserModel.findOne({ email: new RegExp(`^${email}$`, "i") });
    if (existing) {
      const error = new Error("Email is already registered.");
      error.status = 409;
      throw error;
    }
    return normalize(await UserModel.create({
      _id: nanoid(),
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      location,
      bio
    }));
  }
  const data = await readData();
  if (data.users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    const error = new Error("Email is already registered.");
    error.status = 409;
    throw error;
  }
  const user = {
    id: nanoid(),
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    location,
    bio
  };
  data.users.push(user);
  await writeData(data);
  return user;
}

export async function updateUser(id, updates) {
  if (useMongo) {
    await ensureMongo();
    return normalize(await UserModel.findByIdAndUpdate(id, {
      name: updates.name,
      location: updates.location,
      bio: updates.bio
    }, { new: true }).lean());
  }
  const data = await readData();
  const user = data.users.find((candidate) => candidate.id === id);
  if (!user) return null;
  Object.assign(user, {
    name: updates.name ?? user.name,
    location: updates.location ?? user.location,
    bio: updates.bio ?? user.bio
  });
  await writeData(data);
  return user;
}

export async function listListings(filters = {}) {
  if (useMongo) {
    await ensureMongo();
    const query = {};
    if (filters.q) {
      query.$or = [
        { title: new RegExp(filters.q, "i") },
        { description: new RegExp(filters.q, "i") },
        { category: new RegExp(filters.q, "i") }
      ];
    }
    if (filters.category) query.category = new RegExp(`^${filters.category}$`, "i");
    if (filters.condition) query.condition = new RegExp(`^${filters.condition}$`, "i");
    if (filters.location) query.location = new RegExp(filters.location, "i");
    const docs = await ListingModel.find(query).sort({ createdAt: -1 }).lean();
    return docs.map(normalize);
  }
  const data = await readData();
  const q = (filters.q || "").trim().toLowerCase();
  const category = (filters.category || "").trim().toLowerCase();
  const condition = (filters.condition || "").trim().toLowerCase();
  const location = (filters.location || "").trim().toLowerCase();
  return data.listings
    .filter((item) => !q || [item.title, item.description, item.category].join(" ").toLowerCase().includes(q))
    .filter((item) => !category || item.category.toLowerCase() === category)
    .filter((item) => !condition || item.condition.toLowerCase() === condition)
    .filter((item) => !location || item.location.toLowerCase().includes(location))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function findListingById(id) {
  if (useMongo) {
    await ensureMongo();
    return normalize(await ListingModel.findById(id).lean());
  }
  const data = await readData();
  return data.listings.find((listing) => listing.id === id) || null;
}

export async function createListing(ownerId, payload) {
  if (useMongo) {
    await ensureMongo();
    return normalize(await ListingModel.create({
      _id: nanoid(),
      ownerId,
      title: payload.title,
      category: payload.category,
      condition: payload.condition,
      location: payload.location,
      image: payload.image,
      description: payload.description,
      comments: [],
      createdAt: new Date().toISOString()
    }));
  }
  const data = await readData();
  const listing = {
    id: nanoid(),
    ownerId,
    title: payload.title,
    category: payload.category,
    condition: payload.condition,
    location: payload.location,
    image: payload.image,
    description: payload.description,
    comments: [],
    createdAt: new Date().toISOString()
  };
  data.listings.push(listing);
  await writeData(data);
  return listing;
}

export async function addComment(listingId, userName, text, sentiment) {
  if (useMongo) {
    await ensureMongo();
    const comment = { id: nanoid(), user: userName, text, sentiment };
    const result = await ListingModel.findByIdAndUpdate(listingId, { $push: { comments: comment } });
    return result ? comment : null;
  }
  const data = await readData();
  const listing = data.listings.find((candidate) => candidate.id === listingId);
  if (!listing) return null;
  const comment = { id: nanoid(), user: userName, text, sentiment };
  listing.comments.push(comment);
  await writeData(data);
  return comment;
}

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}
