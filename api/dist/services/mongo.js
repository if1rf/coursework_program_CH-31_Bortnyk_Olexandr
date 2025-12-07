"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectMongo = connectMongo;
exports.getProductsCollection = getProductsCollection;
exports.closeMongo = closeMongo;
const mongodb_1 = require("mongodb");
const host = process.env.MONGO_HOST || "mongo";
const port = process.env.MONGO_PORT || "27017";
const user = process.env.MONGO_INITDB_ROOT_USERNAME || process.env.MONGO_USER || "";
const pass = process.env.MONGO_INITDB_ROOT_PASSWORD || process.env.MONGO_PASS || "";
const dbName = process.env.MONGO_DB || "bigdata";
let uri = `mongodb://${host}:${port}`;
if (user && pass) {
    uri = `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/?authSource=admin`;
}
const client = new mongodb_1.MongoClient(uri, {});
let db = null;
async function connectMongo() {
    if (!db) {
        await client.connect();
        db = client.db(dbName);
        console.log("MongoDB connected to", uri, "db:", dbName);
    }
    return db;
}
async function getProductsCollection() {
    const connectedDb = await connectMongo();
    return connectedDb.collection("products");
}
async function closeMongo() {
    try {
        await client.close();
        db = null;
        console.log("MongoDB client closed");
    }
    catch (err) {
        console.error("Error closing MongoDB client:", err);
    }
}
