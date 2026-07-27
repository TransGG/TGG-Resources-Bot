import { getMongoCollection } from './driver.ts';
import type { MasterResourceList, Resource } from '../types.ts';

const collection = getMongoCollection<MasterResourceList>('MasterResourceList');
await collection.createIndex({ id: 1 });

export async function populateMasterListHotlines(hotlines: Resource[]) {
  const { modifiedCount } = await collection.updateOne(
    {},
    { $set: { Hotlines: hotlines } },
    { upsert: true },
  );
  return modifiedCount > 0;
}

export async function populateMasterListOrganisations(
  organisations: Resource[],
) {
  const { modifiedCount } = await collection.updateOne(
    {},
    { $set: { Organisations: organisations } },
    { upsert: true },
  );
  return modifiedCount > 0;
}

export async function retrieveMasterList() {
  const doc = await collection.findOne({});
  return doc;
}
