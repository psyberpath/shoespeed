"use client";

import { useState } from "react";
import CheckInForm from "@/components/CheckInForm";
import ModificationForm from "@/components/ModificationForm";

type TabId = "checkin" | "modify";

const TABS: { id: TabId; step: string; label: string }[] = [
  { id: "checkin", step: "1.", label: "Check In" },
  { id: "modify", step: "2.", label: "Request Shoe Modification" },
];

export default function HomeTabs() {
  const [tab, setTab] = useState<TabId>("checkin");

  return (
    <div className="flex flex-1 flex-col">
      <nav className="workshop-card grid grid-cols-2 gap-1 p-1" aria-label="Main tabs">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={active ? "page" : undefined}
              className={`font-heading rounded-lg px-3 py-3 text-left text-sm font-bold transition-colors ${
                active
                  ? "bg-ink text-canvas"
                  : "text-stone-warm hover:bg-canvas active:bg-canvas"
              }`}
            >
              <span className="font-mono-tab mr-1 text-xs font-medium">{t.step}</span>
              {t.id === "checkin" ? "Check In" : "Modify a Shoe"}
            </button>
          );
        })}
      </nav>

      <div className="mt-4">
        {tab === "checkin" ? <CheckInForm /> : <ModificationForm />}
      </div>

      <footer className="mt-auto pt-8 text-center text-xs text-stone-warm">
        Questions at the desk? Ask for the workshop lead.
      </footer>
    </div>
  );
}
