// The type is taken from the first bytes of the file, never from its name or from what the browser says.
// SVG is not accepted: it can hold scripts.
export const imageTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" } as const;
export type ImageExtension = keyof typeof imageTypes;

export function imageExtension(bytes: Buffer): ImageExtension | null {
  const text = (from: number, to: number) => bytes.toString("latin1", from, to);
  if (bytes.length < 32) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (text(4, 8) === "ftyp" && /^avi[fs]$/.test(text(8, 12))) return "avif";
  if (/^GIF8[79]a$/.test(text(0, 6))) return "gif";
  return null;
}

export function readDataImage(value: string) {
  const match = /^data:image\/(?:jpeg|png|webp|avif|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return null;
  const bytes = Buffer.from(match[1], "base64");
  const extension = imageExtension(bytes);
  return extension && { bytes, extension };
}
