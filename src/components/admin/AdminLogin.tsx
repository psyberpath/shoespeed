"use client";

import { useActionState } from "react";
import { loginWithPin, type LoginState } from "@/app/actions/admin";

export default function AdminLogin() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginWithPin, {});

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-4">
      <div className="workshop-card px-6 py-8">
        <p className="font-mono-tab text-xs tracking-[0.08em] text-cognac uppercase">
          Workshop desk
        </p>
        <h1 className="font-heading mt-1 text-2xl font-bold">Admin sign-in</h1>
        <p className="mt-1.5 text-sm text-stone-warm">
          Enter the workshop PIN to open the Shoe Speed Hangout dashboard.
        </p>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="pin" className="label-text">
              PIN
            </label>
            <input
              id="pin"
              name="pin"
              className="field font-mono-tab text-center text-2xl tracking-[0.4em]"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              required
              placeholder="••••••"
            />
          </div>

          {state.error ? (
            <p role="alert" className="rounded-lg bg-terracotta/10 px-3 py-2.5 text-sm text-terracotta">
              {state.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="font-heading w-full rounded-lg bg-cognac px-4 py-3.5 text-base font-bold text-white active:bg-cognac-dark disabled:opacity-60"
          >
            {pending ? "Checking…" : "Open Dashboard"}
          </button>
        </form>
      </div>
    </main>
  );
}
