import { unstable_cache } from 'next/cache';
import { samples } from './samples';
import { db, Design } from './db';
import type { Item } from './item';

export const catalogue = unstable_cache(async (): Promise<Item[]> => {
  if (!process.env.MONGODB_URI) return samples;
  await db();
  const records = await Design.find({}, '-imageId -backImageId -sleeveImageId -extraImageIds')
    .sort({ createdAt: -1 }).lean();
  const items: (Item & { sharedName?: boolean })[] = JSON.parse(JSON.stringify(records));
  return items.map(({sharedName, ...item}) => {
    if (sharedName) delete item.nameHi;
    return item;
  });
}, ['catalogue-v16'], {tags:['designs'], revalidate:300});
