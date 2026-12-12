"use client";

import { useState } from "react";
import ShoeLogView from "@/components/admin/ShoeLogView";
import AttendanceView from "@/components/admin/AttendanceView";
import type { AttendeeRow, ShoeOrderRow } from "@/lib/types";

type ViewId = "shoeLog" | "attendance";

export default function AdminDataViews({
  attendees,
  orders,
}: {
  attendees: AttendeeRow[];
  orders: ShoeOrderRow[];
}) {
  const [view, setView] = useState<ViewId>("shoeLog");

  return (
    <div>
      <nav className="workshop-card grid grid-cols-2 gap-1 p-1" aria-label="Dashboard views">
        <button
          type="button"
          onClick={() => setView("shoeLog")}
          aria-current={view === "shoeLog" ? "page" : undefined}
          className={`font-heading rounded-lg px-3 py-2.5 text-sm font-bold transition-colors ${
            view === "shoeLog" ? "bg-ink text-canvas" : "text-stone-warm hover:bg-canvas"
          }`}
        >
          Shoe Log
        </button>
        <button
          type="button"
          onClick={() => setView("attendance")}
          aria-current={view === "attendance" ? "page" : undefined}
          className={`font-heading rounded-lg px-3 py-2.5 text-sm font-bold transition-colors ${
            view === "attendance" ? "bg-ink text-canvas" : "text-stone-warm hover:bg-canvas"
          }`}
        >
          Attendance List
        </button>
      </nav>

      <div className="mt-4">
        {view === "shoeLog" ? <ShoeLogView orders={orders} /> : <AttendanceView attendees={attendees} />}
      </div>
    </div>
  );
}
