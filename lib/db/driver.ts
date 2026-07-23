import { MongoClient, type CollectionOptions, type Document } from "mongodb";

const client = new MongoClient(Bun.env.MONGODB_URI!);
await client.connect();

const db = client.db();

export function getMongoCollection<T extends Document>(
  name: string,
  options?: CollectionOptions,
) {
  return db.collection<T>(`${Bun.env.MONGODB_PREFIX ?? ""}${name}`, options);
}

export async function listMongoCollections() {
  return await db.collections();
}

export const session = client.startSession();
