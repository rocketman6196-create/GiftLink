import { MongoClient } from "mongodb";
import "dotenv/config";

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri);
let database;

export async function connectToDatabase() {
  if (!database) {
    await client.connect();
    database = client.db(process.env.MONGODB_DB || "giftlink");
  }
  return database;
}
