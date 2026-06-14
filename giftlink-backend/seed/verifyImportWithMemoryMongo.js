import { MongoMemoryServer } from "mongodb-memory-server";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { MongoClient } from "mongodb";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const giftsPath = path.join(__dirname, "..", "data", "gifts.json");
const gifts = JSON.parse(await readFile(giftsPath, "utf8"));
const mongo = await MongoMemoryServer.create();
const client = new MongoClient(mongo.getUri());

await client.connect();
const db = client.db("giftlink");
await db.collection("gifts").insertMany(gifts);
const count = await db.collection("gifts").countDocuments();

console.log("MongoDB import verification");
console.log(`Database: giftlink`);
console.log(`Collection: gifts`);
console.log(`Imported ${count} documents into MongoDB.`);

await client.close();
await mongo.stop();
