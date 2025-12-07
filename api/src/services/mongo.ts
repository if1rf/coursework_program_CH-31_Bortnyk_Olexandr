import { MongoClient, Db, Collection } from "mongodb";

const host = process.env.MONGO_HOST || "mongo";
const port = process.env.MONGO_PORT || "27017";
const user = process.env.MONGO_INITDB_ROOT_USERNAME || process.env.MONGO_USER || "";
const pass = process.env.MONGO_INITDB_ROOT_PASSWORD || process.env.MONGO_PASS || "";
const dbName = process.env.MONGO_DB || "bigdata";

let uri = `mongodb://${host}:${port}`;
if (user && pass) {
  uri = `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/?authSource=admin`;
}

const client = new MongoClient(uri, {});
let db: Db | null = null;

export async function connectMongo(): Promise<Db> {
  if (!db) {
    await client.connect();
    db = client.db(dbName);
    console.log("MongoDB connected to", uri, "db:", dbName);
  }
  return db;
}

export async function getProductsCollection(): Promise<Collection> {
  const connectedDb = await connectMongo();
  return connectedDb.collection("products");
}

export async function closeMongo(): Promise<void> {
  try {
    await client.close();
    db = null;
    console.log("MongoDB client closed");
  } catch (err) {
    console.error("Error closing MongoDB client:", err);
  }
}