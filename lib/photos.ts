import type {Item} from './item';

export const minimumPhotos = 3;
export const validPhoto = (file:File) =>
  file.size > 0 && file.size <= 5 * 1024 * 1024 &&
  ['image/jpeg','image/png','image/webp'].includes(file.type);

export function photoList(d: Item) {
  return [d.image,d.backImage,d.sleeveImage,...(d.extraImages || [])]
    .filter((src):src is string=>Boolean(src));
}
