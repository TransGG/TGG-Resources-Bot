import { getMongoCollection } from './driver.ts';
import type { Resource } from '../types.ts';
import type { WithId } from 'mongodb';

const collection = getMongoCollection<Resource>('resources');
await collection.createIndex({ id: 1 });

export async function insertResource(
  country: string,
  continent: string,
  title: string,
  contents: string,
  type: 'Organisation' | 'Hotline',
) {
  const { modifiedCount } = await collection.updateOne(
    { country: country, type: type },
    {
      $set: { continent: continent, title: title, data: contents, type: type },
    },
    { upsert: true },
  );
  return modifiedCount > 0;
}

export async function getResourceByCountry(country: string) {
  const doc = await collection.findOne({ country });
  return doc;
}

export async function getResourceByCountryAndType(
  country: string,
  type: 'Hotline' | 'Organisation',
) {
  const doc = await collection.findOne({ country: country, type: type });
  return doc;
}

export async function getResourcesByContinent(continent: string) {
  const doc = collection.find({ continent: continent });
  return await doc.toArray();
}

export async function getAllResourcesByType(type: 'Organisation' | 'Hotline') {
  const doc = collection.find({ type: type });
  return await doc.toArray();
}

export async function DeleteResourceByCountryAndType(
  country: string,
  type: 'Organisation' | 'Hotline',
) {
  await collection.deleteOne({ country: country, type: type });
}

export async function getAllResources() {
  const doc = collection.find();
  return await doc.toArray();
}
