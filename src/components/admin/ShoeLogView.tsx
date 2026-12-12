"use client";

import { downloadCsv, toCsv } from "@/lib/csv";
import { formatTimestamp, shortId } from "@/lib/format";
import type { ShoeOrderRow } from "@/lib/types";

export default function ShoeLogView({ orders }: { orders: ShoeOrderRow[] }) {
  return (
    <section aria-label="Shoe log">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs text-stone-warm">
          Newest first. <span className="font-mono-tab">{orders.length}</span> entries.
        </p>
        <button
          type="button"
          onClick={() =>
            downloadCsv(
              `shoe-log-${new Date().toISOString().slice(0, 10)}.csv`,
              toCsv(
                ["Order ID", "Status", "Customer", "Notes", "Photo URL", "Logged at"],
                orders.map((o) => ({
                  "Order ID": shortId(o.id),
                  Status: o.order_type,
                  Customer: o.customer_identifier,
                  Notes: o.notes,
                  "Photo URL": o.photo_url ?? "",
                  "Logged at": o.created_at,
                }))
              )
            )
          }
          className="font-heading rounded-lg border border-edge bg-surface px-3 py-2 text-xs font-bold text-cognac active:bg-canvas"
        >
          Export CSV
        </button>
      </div>

      {orders.length === 0 ? (
        <p className="workshop-card px-5 py-8 text-center text-sm text-stone-warm">
          No purchases or modification requests logged yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id} className="workshop-card flex gap-3 p-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-edge bg-canvas">
                {order.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={order.photo_url}
                    alt={`Photo for order ${shortId(order.id)}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-stone-warm">
                    no photo
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tab text-[11px] font-bold text-stone-warm">
                    #{shortId(order.id)}
                  </span>
                  <StatusBadge type={order.order_type} />
                </div>
                <p className="mt-1 truncate text-sm font-semibold text-ink">
                  {order.customer_identifier || "Walk-in customer"}
                </p>
                {order.notes ? (
                  <p className="mt-0.5 line-clamp-3 text-xs leading-relaxed text-stone-warm">
                    {order.notes}
                  </p>
                ) : null}
                <p className="mt-1.5 text-[11px] text-stone-warm">
                  {formatTimestamp(order.created_at)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function StatusBadge({ type }: { type: ShoeOrderRow["order_type"] }) {
  const isOffShelf = type === "BOUGHT_OFF_SHELF";
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${
        isOffShelf
          ? "border-sage/30 bg-sage/10 text-sage"
          : "border-terracotta/30 bg-terracotta/10 text-terracotta"
      }`}
    >
      {isOffShelf ? "Bought Off Shelf" : "Custom Modification"}
    </span>
  );
}
