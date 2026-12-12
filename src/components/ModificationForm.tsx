"use client";

import { useRef, useState, useTransition } from "react";
import { submitShoeModification } from "@/app/actions/orders";
import { compressImageToDataUrl } from "@/lib/compress";

export default function ModificationForm() {
  const [customerIdentifier, setCustomerIdentifier] = useState("");
  const [notes, setNotes] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoDataUrl(null);
      setPhotoName(null);
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setPhotoDataUrl(compressed);
      setPhotoName(file.name || "shoe-photo.jpg");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that photo.");
    }
  }

  function clearPhoto() {
    setPhotoDataUrl(null);
    setPhotoName(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await submitShoeModification({
        customerIdentifier,
        photoDataUrl: photoDataUrl ?? "",
        notes,
      });
      if (result.ok) {
        setDone(true);
      } else {
        setError(result.error);
      }
    });
  }

  if (done) {
    return (
      <section className="workshop-card px-5 py-8 text-center">
        <p className="font-mono-tab text-xs tracking-[0.08em] text-cognac uppercase">
          Request logged
        </p>
        <h2 className="font-heading mt-2 text-2xl font-bold">Modification request received</h2>
        <p className="mt-3 text-sm text-stone-warm">
          The workbench has your shoe and the details. We&apos;ll reach out on WhatsApp when
          it&apos;s ready.
        </p>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setCustomerIdentifier("");
            setNotes("");
            clearPhoto();
          }}
          className="font-heading mt-6 w-full rounded-lg border border-edge bg-surface px-4 py-3 text-sm font-bold text-ink active:bg-canvas"
        >
          Send another request
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="workshop-card space-y-4 px-5 py-6" noValidate>
      <div>
        <label htmlFor="customer" className="label-text">
          Customer name or WhatsApp number
        </label>
        <input
          id="customer"
          className="field"
          type="text"
          required
          value={customerIdentifier}
          onChange={(e) => setCustomerIdentifier(e.target.value)}
          placeholder="Amara Okafor or +234 803 555 0123"
        />
        <p className="mt-1.5 text-xs text-stone-warm">
          This links the order to your check-in record.
        </p>
      </div>

      <div>
        <span className="label-text">Shoe photo</span>
        {photoDataUrl ? (
          <div className="rounded-lg border border-edge bg-canvas p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoDataUrl}
              alt="Selected shoe photo preview"
              className="h-44 w-full rounded-md object-cover"
            />
            <div className="mt-2 flex items-center justify-between gap-2 px-1">
              <span className="truncate text-xs text-stone-warm">{photoName}</span>
              <button
                type="button"
                onClick={clearPhoto}
                className="text-xs font-semibold text-cognac underline underline-offset-2"
              >
                Replace
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center gap-1.5 rounded-lg border border-dashed border-edge bg-canvas px-4 py-7 text-center active:bg-surface"
          >
            <span className="font-heading text-sm font-bold text-ink">Take / attach a photo of the shoe</span>
            <span className="text-xs text-stone-warm">
              Opens your camera. Photo is compressed before sending.
            </span>
          </button>
        )}
        <input
          ref={fileRef}
          id="shoePhoto"
          type="file"
          accept="image/*"
          capture="environment"
          required
          className="hidden"
          onChange={handleFile}
        />
      </div>

      <div>
        <label htmlFor="notes" className="label-text">
          Modification details
        </label>
        <textarea
          id="notes"
          className="field min-h-28 resize-y"
          required
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Example: Make this sole black, change leather to suede, size 43"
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
        {pending ? "Sending request…" : "Send Request"}
      </button>
    </form>
  );
}
