import { getMongoCollection } from "./driver.ts";
import type { MasterResourceList, Resource } from "../types.ts";

const collection = getMongoCollection<MasterResourceList>("MasterResourceList");
await collection.createIndex({ id: 1 });

export async function populateMasterList(resourceslist: Resource[]) {
  const { modifiedCount } = await collection.updateOne(
    {},
    { $set: { resources: resourceslist } },
    { upsert: true },
  );
  return modifiedCount > 0;
}

export async function retrieveMasterList() {
  const doc = await collection.findOne({});
  return doc;
}
