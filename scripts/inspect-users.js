import { MongoClient } from "mongodb";
import "dotenv/config";

if (!process.env.MONGODB_URI) {
  console.error("Set MONGODB_URI in Backend/.env first.");
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);

try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "resume_generate");
  const users = db.collection("users");
  const sample = await users.findOne({});
  const indexes = await users.indexes();
  console.log("Sample user:", JSON.stringify(sample, null, 2));
  console.log("Indexes:", JSON.stringify(indexes, null, 2));
  console.log("Count:", await users.countDocuments());
} finally {
  await client.close();
}
