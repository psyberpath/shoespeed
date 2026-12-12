"use server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { isAdmin } from "@/lib/auth";
import { storePhotoFromDataUrl } from "@/lib/photo";

export type OrderResult = { ok: true } | { ok: false; error: string };

/** Public tab "2. Request Shoe Modification". */
export async function submitShoeModification(input: {
  customerIdentifier: string;
  photoDataUrl: string;
  notes: string;
}): Promise<OrderResult> {
  const customerIdentifier = input.customerIdentifier.trim();
  const notes = input.notes.trim();

  if (!customerIdentifier) return { ok: false, error: "Enter the customer's name or WhatsApp number." };
  if (!input.photoDataUrl) return { ok: false, error: "Take or attach a photo of the shoe." };
  if (!notes) return { ok: false, error: "Describe the modification requested." };

  let photoUrl: string | null;
  try {
    photoUrl = await storePhotoFromDataUrl(input.photoDataUrl);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Photo upload failed." };
  }
  if (!photoUrl) return { ok: false, error: "Photo upload failed. Try again." };

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("shoe_orders").insert({
    customer_identifier: customerIdentifier,
    order_type: "MODIFICATION",
    photo_url: photoUrl,
    notes,
  });
  if (error) return { ok: false, error: "The request could not be saved. Try again." };
  return { ok: true };
}

/** Admin action: "+ Log Off-Shelf Purchase". */
export async function logOffShelfPurchase(input: {
  customerIdentifier: string;
  photoDataUrl: string;
  notes: string;
}): Promise<OrderResult> {
  if (!(await isAdmin())) return { ok: false, error: "Session expired. Sign in again." };

  const customerIdentifier = input.customerIdentifier.trim();
  const notes = input.notes.trim();

  if (!customerIdentifier && !notes) {
    return { ok: false, error: "Add at least a customer name/phone or a quick note." };
  }

  let photoUrl: string | null = null;
  try {
    photoUrl = await storePhotoFromDataUrl(input.photoDataUrl);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Photo upload failed." };
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("shoe_orders").insert({
    customer_identifier: customerIdentifier,
    order_type: "BOUGHT_OFF_SHELF",
    photo_url: photoUrl,
    notes,
  });
  if (error) return { ok: false, error: "The purchase could not be saved. Try again." };
  return { ok: true };
}
