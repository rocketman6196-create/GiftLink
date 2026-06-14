import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { connectToDatabase } from "../models/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const giftsPath = path.join(__dirname, "..", "data", "gifts.json");
const gifts = JSON.parse(await readFile(giftsPath, "utf8"));
const db = await connectToDatabase();

await db.collection("gifts").deleteMany({});
const result = await db.collection("gifts").insertMany(gifts);

console.log(`Imported ${result.insertedCount} documents into MongoDB collection gifts.`);
process.exit(0);
