"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { logOffShelfPurchase } from "@/app/actions/orders";
import { compressImageToDataUrl } from "@/lib/compress";

export default function OffShelfModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [customerIdentifier, setCustomerIdentifier] = useState("");
  const [notes, setNotes] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoDataUrl(null);
      return;
    }
    try {
      setPhotoDataUrl(await compressImageToDataUrl(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that photo.");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await logOffShelfPurchase({
        customerIdentifier,
        photoDataUrl: photoDataUrl ?? "",
        notes,
      });
      if (result.ok) {
        setSaved(true);
        router.refresh();
        window.setTimeout(onClose, 900);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 px-4 pb-4"
      role="dialog"
      aria-modal="true"
      aria-label="Log off-shelf purchase"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="workshop-card max-h-[90dvh] w-full max-w-md overflow-y-auto px-5 py-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono-tab text-xs tracking-[0.08em] text-sage uppercase">
              Bought off shelf
            </p>
            <h2 className="font-heading mt-1 text-xl font-bold">Log a shelf purchase</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md border border-edge px-2.5 py-1 text-sm font-semibold text-stone-warm active:bg-canvas"
          >
            ✕
          </button>
        </div>

        {saved ? (
          <p className="mt-6 rounded-lg bg-sage/10 px-3 py-3 text-sm font-semibold text-sage">
            Purchase logged. Closing…
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="purchaseCustomer" className="label-text">
                Customer name / phone <span className="normal-case">(optional)</span>
              </label>
              <input
                id="purchaseCustomer"
                className="field"
                type="text"
                value={customerIdentifier}
                onChange={(e) => setCustomerIdentifier(e.target.value)}
                placeholder="Amara or +234 803 555 0123"
              />
            </div>

            <div>
              <span className="label-text">
                Shoe photo <span className="normal-case">(optional)</span>
              </span>
              {photoDataUrl ? (
                <div className="rounded-lg border border-edge bg-canvas p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoDataUrl}
                    alt="Purchase photo preview"
                    className="h-36 w-full rounded-md object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="mt-2 text-xs font-semibold text-cognac underline underline-offset-2"
                  >
                    Remove photo
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full rounded-lg border border-dashed border-edge bg-canvas px-4 py-5 text-sm font-semibold text-stone-warm active:bg-surface"
                >
                  Take / attach photo
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFile}
              />
            </div>

            <div>
              <label htmlFor="purchaseNotes" className="label-text">
                Quick note
              </label>
              <textarea
                id="purchaseNotes"
                className="field min-h-24 resize-y"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Brown Chelsea Boot, Size 42, Paid via Transfer"
              />
            </div>

            {error ? (
              <p role="alert" className="rounded-lg bg-terracotta/10 px-3 py-2.5 text-sm text-terracotta">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={pending}
              className="font-heading w-full rounded-lg bg-cognac px-4 py-3.5 text-base font-bold text-white active:bg-cognac-dark disabled:opacity-60"
            >
              {pending ? "Saving…" : "Save Purchase"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
