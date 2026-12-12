/**
 * Turns a stored phone string into a digits-only international number.
 * Input examples: "+234 803 555 0123", "08035550123", "2348035550123".
 * Returns null when there is nothing usable.
 */
export function toInternationalDigits(raw: string): string | null {
  const digits = (raw ?? "").replace(/\D+/g, "");
  if (!digits) return null;

  // Local Nigerian format: leading 0 -> drop it, add country code.
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;

  // Missing country code on a 10-digit local number.
  if (digits.length === 10) return `234${digits}`;

  return digits;
}

export function whatsappLink(raw: string): string | null {
  const digits = toInternationalDigits(raw);
  return digits ? `https://wa.me/${digits}` : null;
}

export function telLink(raw: string): string | null {
  const digits = toInternationalDigits(raw);
  return digits ? `tel:+${digits}` : null;
}
