import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

function getUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }
  return uri;
}

export async function connectToDatabase() {
  if (globalForMongo._mongo?.db) {
    return globalForMongo._mongo;
  }

  if (!globalForMongo._mongoPromise) {
    const client = new MongoClient(getUri());
    globalForMongo._mongoPromise = client.connect().then((connectedClient) => {
      const db = connectedClient.db(process.env.MONGODB_DB || "resume_generate");
      globalForMongo._mongo = { client: connectedClient, db };
      return globalForMongo._mongo;
    });
  }

  return globalForMongo._mongoPromise;
}
