import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "causalfunnel_analytics";

type CachedMongo = {
  client?: MongoClient;
  promise?: Promise<MongoClient>;
};

declare global {
  var _mongo: CachedMongo | undefined;
}

const cached = global._mongo || (global._mongo = {});

export async function getMongoClient() {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (cached.client) {
    return cached.client;
  }

  if (!cached.promise) {
    cached.promise = new MongoClient(uri).connect();
  }

  cached.client = await cached.promise;
  return cached.client;
}

export async function getEventsCollection() {
  const client = await getMongoClient();
  return client.db(dbName).collection<EventDocument>("events");
}

export type EventType = "page_view" | "click";

export type EventDocument = {
  session_id: string;
  type: EventType;
  page_url: string;
  timestamp: Date;
  x?: number;
  y?: number;
  user_agent?: string;
  created_at: Date;
};
