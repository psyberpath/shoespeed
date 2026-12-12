"use server";

import { getSupabaseAdmin } from "@/lib/supabase";

export type CheckInResult =
  | { ok: true; fullName: string; checkInNumber: number }
  | { ok: false; error: string };

export async function registerAttendee(input: {
  fullName: string;
  whatsappNumber: string;
  callNumber: string;
  email: string;
}): Promise<CheckInResult> {
  const fullName = input.fullName.trim();
  const whatsappNumber = input.whatsappNumber.trim();
  const callNumber = input.callNumber.trim();
  const email = input.email.trim();

  if (!fullName) return { ok: false, error: "Enter the guest's full name." };
  if (!whatsappNumber) return { ok: false, error: "Enter a WhatsApp number." };
  if (!callNumber) return { ok: false, error: "Enter a call number (or tick 'Same as WhatsApp Number')." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("attendees")
    .insert({ full_name: fullName, whatsapp_number: whatsappNumber, call_number: callNumber, email })
    .select("created_at")
    .single();

  if (error || !data) {
    return { ok: false, error: "Check-in could not be saved. Check the connection and try again." };
  }

  // Check-in number = position in the queue based on arrival time.
  const { count, error: countError } = await supabase
    .from("attendees")
    .select("id", { count: "exact", head: true })
    .lte("created_at", data.created_at);

  if (countError || count === null) {
    return { ok: true, fullName, checkInNumber: 1 };
  }

  return { ok: true, fullName, checkInNumber: count };
}
