import "server-only";
import { randomUUID } from "node:crypto";
import { must, serverDatabase } from "./admin/db";
import { imageTypes, readDataImage, type ImageExtension } from "./image-type";

// Pictures live in a closed storage and are given out by app/media, so the storage itself has no public address.
const bucket = "portfolio-media";
const maxBytes = 3 * 1024 * 1024;
const namePattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png|webp|avif|gif)$/;

export async function savePicture(value: string) {
  const picture = readDataImage(value);
  if (!picture || picture.bytes.length > maxBytes) return null;
  const name = `${randomUUID()}.${picture.extension}`;
  must(await serverDatabase().storage.from(bucket).upload(name, picture.bytes, { contentType: imageTypes[picture.extension], upsert: false }));
  return `/media/${name}`;
}

export async function readPicture(name: string) {
  const extension = namePattern.exec(name)?.[1] as ImageExtension | undefined;
  if (!extension) return null;
  const { data, error } = await serverDatabase().storage.from(bucket).download(name);
  return error || !data ? null : { data, type: imageTypes[extension] };
}
