import { savedContentEnabled } from "@/lib/content-source";
import { readPicture } from "@/lib/media";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const picture = savedContentEnabled() ? await readPicture((await params).name).catch(() => null) : null;
  if (!picture) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  // A new picture always gets a new name, so this one never changes.
  return new Response(picture.data, { headers: {
    "Content-Type": picture.type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "Content-Security-Policy": "default-src 'none'; sandbox",
  } });
}
