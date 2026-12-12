import { getSupabaseAdmin } from "@/lib/supabase";

const PHOTO_BUCKET = "shoe-photos";

/**
 * Stores a compressed JPEG data URL into the public `shoe-photos` bucket and
 * returns its public URL. Returns null when the payload is empty.
 */
export async function storePhotoFromDataUrl(dataUrl: string | null | undefined): Promise<string | null> {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) return null;

  const match = /^data:(image\/[a-zA-Z+]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;

  const [, mime, base64] = match;
  const bytes = Buffer.from(base64, "base64");
  if (bytes.byteLength === 0) return null;

  const supabase = getSupabaseAdmin();
  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, bytes, {
    contentType: mime,
    upsert: false,
  });
  if (error) {
    throw new Error(`Photo upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
