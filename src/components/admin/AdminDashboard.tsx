"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { logoutAdmin } from "@/app/actions/admin";
import OffShelfModal from "@/components/admin/OffShelfModal";
import AdminDataViews from "@/components/admin/AdminDataViews";
import type { AttendeeRow, ShoeOrderRow } from "@/lib/types";

type Metrics = { attendees: number; offShelf: number; modifications: number };

export default function AdminDashboard({
  attendees,
  orders,
  metrics,
}: {
  attendees: AttendeeRow[];
  orders: ShoeOrderRow[];
  metrics: Metrics;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);

  // Keep the counts and feeds live during the hangout.
  useEffect(() => {
    const id = setInterval(() => router.refresh(), 15000);
    return () => clearInterval(id);
  }, [router]);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-5 pb-14">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono-tab text-xs tracking-[0.08em] text-cognac uppercase">
            Workshop desk
          </p>
          <h1 className="font-heading mt-1 text-2xl leading-tight font-bold">
            Shoe Speed Hangout — Admin
          </h1>
        </div>
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="font-heading rounded-lg border border-edge bg-surface px-3 py-2 text-xs font-bold text-stone-warm active:bg-canvas"
          >
            Sign out
          </button>
        </form>
      </header>

      <section className="mt-4 grid grid-cols-3 gap-2" aria-label="Live metrics">
        <MetricCard label="Checked in" value={metrics.attendees} />
        <MetricCard label="Off-shelf purchases" value={metrics.offShelf} />
        <MetricCard label="Custom modifications" value={metrics.modifications} />
      </section>

      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="font-heading mt-4 w-full rounded-lg bg-cognac px-4 py-3.5 text-base font-bold text-white active:bg-cognac-dark"
      >
        + Log Off-Shelf Purchase
      </button>

      <div className="mt-6">
        <AdminDataViews attendees={attendees} orders={orders} />
      </div>

      {modalOpen ? <OffShelfModal onClose={() => setModalOpen(false)} /> : null}
    </main>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="workshop-card px-3 py-3.5 text-center">
      <p className="font-mono-tab text-3xl leading-none font-bold text-ink">{value}</p>
      <p className="mt-1.5 text-[11px] leading-tight font-medium text-stone-warm">{label}</p>
    </div>
  );
}
