import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../../src/config/db.js";

let mongod: MongoMemoryServer;

export async function startTestDB() {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await connectDB(uri);
}

export async function stopTestDB() {
  await disconnectDB();
  if (mongod) await mongod.stop();
}
