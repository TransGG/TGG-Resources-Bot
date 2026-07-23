import { getMongoCollection } from "./driver.ts";
import type { Resource } from "../types.ts";

const collection = getMongoCollection<Resource>("resources");
await collection.createIndex({ id: 1 });

export async function insertResource(
  country: string,
  continent: string,
  title: string,
  contents: string,
) {
  const { modifiedCount } = await collection.updateOne(
    { country: country },
    { $set: { continent: continent, title: title, data: contents } },
    { upsert: true },
  );
  return modifiedCount > 0;
}

export async function getResourceByCountry(country: string) {
  const doc = await collection.findOne({ country });
  return doc;
}

export async function getResourcesByContinent(continent: string) {
  const doc = collection.find({ continent });
  return await doc.toArray();
}

export async function getAllResources() {
  const docs = collection.find({});
  return await docs.toArray();
}
