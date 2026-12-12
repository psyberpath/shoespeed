"use client";

import { useMemo, useState } from "react";
import { downloadCsv, toCsv } from "@/lib/csv";
import { formatTimestamp } from "@/lib/format";
import { telLink, whatsappLink } from "@/lib/phone";
import type { AttendeeRow } from "@/lib/types";

export default function AttendanceView({ attendees }: { attendees: AttendeeRow[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return attendees;
    return attendees.filter((a) =>
      [a.full_name, a.whatsapp_number, a.call_number, a.email]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [attendees, query]);

  return (
    <section aria-label="Attendance list">
      <div className="mb-3 space-y-2">
        <input
          type="search"
          className="field"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone, or email…"
          aria-label="Search attendees"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-stone-warm">
            Showing <span className="font-mono-tab">{filtered.length}</span> of{" "}
            <span className="font-mono-tab">{attendees.length}</span> guests.
          </p>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                `attendance-${new Date().toISOString().slice(0, 10)}.csv`,
                toCsv(
                  ["Check-in #", "Full name", "WhatsApp", "Call number", "Email", "Checked in at"],
                  attendees.map((a) => ({
                    "Check-in #": String(attendees.length - attendees.indexOf(a)).padStart(3, "0"),
                    "Full name": a.full_name,
                    WhatsApp: a.whatsapp_number,
                    "Call number": a.call_number,
                    Email: a.email,
                    "Checked in at": a.created_at,
                  }))
                )
              )
            }
            className="font-heading rounded-lg border border-edge bg-surface px-3 py-2 text-xs font-bold text-cognac active:bg-canvas"
          >
            Export CSV
        </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="workshop-card px-5 py-8 text-center text-sm text-stone-warm">
          No guests match that search yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((a) => {
            const wa = whatsappLink(a.whatsapp_number);
            const call = telLink(a.call_number);
            return (
              <li key={a.id} className="workshop-card p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{a.full_name}</p>
                    <p className="truncate text-xs text-stone-warm">{a.email}</p>
                    <p className="mt-0.5 text-[11px] text-stone-warm">
                      Checked in {formatTimestamp(a.created_at)}
                    </p>
                  </div>
                  <span className="font-mono-tab shrink-0 text-xs font-bold text-stone-warm">
                    #{String(attendees.length - attendees.indexOf(a)).padStart(3, "0")}
                  </span>
                </div>

                <div className="mt-2.5 flex gap-2">
                  {wa ? (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-heading flex-1 rounded-lg bg-sage px-3 py-2 text-center text-xs font-bold text-white"
                    >
                      WhatsApp
                    </a>
                  ) : null}
                  {call ? (
                    <a
                      href={call}
                      className="font-heading flex-1 rounded-lg border border-edge bg-surface px-3 py-2 text-center text-xs font-bold text-ink active:bg-canvas"
                    >
                      Call
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
