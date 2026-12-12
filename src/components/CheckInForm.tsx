"use client";

import { useState, useTransition } from "react";
import { registerAttendee } from "@/app/actions/attendees";

type Confirmation = { fullName: string; checkInNumber: number };

export default function CheckInForm() {
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("+234 ");
  const [sameAsWhatsApp, setSameAsWhatsApp] = useState(false);
  const [callNumber, setCallNumber] = useState("");
  const [email, setEmail] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await registerAttendee({
        fullName,
        whatsappNumber,
        callNumber: sameAsWhatsApp ? whatsappNumber : callNumber,
        email,
      });
      if (result.ok) {
        setConfirmation({ fullName: result.fullName, checkInNumber: result.checkInNumber });
      } else {
        setError(result.error);
      }
    });
  }

  if (confirmation) {
    return (
      <section className="workshop-card px-5 py-8 text-center">
        <p className="font-mono-tab text-xs tracking-[0.08em] text-sage uppercase">
          Checked in
        </p>
        <h2 className="font-heading mt-2 text-2xl font-bold break-words">
          {confirmation.fullName}
        </h2>
        <p className="mt-4 text-sm text-stone-warm">Your check-in number</p>
        <p className="font-mono-tab mt-1 text-5xl font-bold text-cognac">
          {String(confirmation.checkInNumber).padStart(3, "0")}
        </p>
        <p className="mt-5 text-sm text-stone-warm">
          You&apos;re in. Head to the shelf, or open tab 2 to request a modification.
        </p>
        <button
          type="button"
          onClick={() => {
            setConfirmation(null);
            setFullName("");
            setWhatsappNumber("+234 ");
            setCallNumber("");
            setEmail("");
            setSameAsWhatsApp(false);
          }}
          className="font-heading mt-6 w-full rounded-lg border border-edge bg-surface px-4 py-3 text-sm font-bold text-ink active:bg-canvas"
        >
          Check in the next guest
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="workshop-card space-y-4 px-5 py-6" noValidate>
      <div>
        <label htmlFor="fullName" className="label-text">
          Full name
        </label>
        <input
          id="fullName"
          className="field"
          type="text"
          autoComplete="name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Amara Okafor"
        />
      </div>

      <div>
        <label htmlFor="whatsapp" className="label-text">
          WhatsApp number
        </label>
        <input
          id="whatsapp"
          className="field"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={whatsappNumber}
          onChange={(e) => setWhatsappNumber(e.target.value)}
          placeholder="+234 803 555 0123"
        />
      </div>

      <div>
        <label htmlFor="call" className="label-text">
          Call number
        </label>
        <input
          id="call"
          className="field"
          type="tel"
          inputMode="tel"
          required
          value={sameAsWhatsApp ? whatsappNumber : callNumber}
          onChange={(e) => setCallNumber(e.target.value)}
          disabled={sameAsWhatsApp}
          placeholder="+234 803 555 0123"
        />
        <label className="mt-2.5 flex items-center gap-2.5 text-sm text-stone-warm">
          <input
            type="checkbox"
            className="size-4 accent-cognac"
            checked={sameAsWhatsApp}
            onChange={(e) => setSameAsWhatsApp(e.target.checked)}
          />
          Same as WhatsApp number
        </label>
      </div>

      <div>
        <label htmlFor="email" className="label-text">
          Email address
        </label>
        <input
          id="email"
          className="field"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="amara@example.com"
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
        {pending ? "Checking in…" : "Check In"}
      </button>
    </form>
  );
}
