import { redirect } from "next/navigation";
import { getSupabaseAdmin } from "@/lib/supabase";
import { isAdmin } from "@/lib/auth";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard from "@/components/admin/AdminDashboard";
import type { AttendeeRow, ShoeOrderRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) {
    return <AdminLogin />;
  }

  const supabase = getSupabaseAdmin();

  const [attendeesRes, ordersRes, attendeeCountRes] = await Promise.all([
    supabase.from("attendees").select("*").order("created_at", { ascending: false }),
    supabase.from("shoe_orders").select("*").order("created_at", { ascending: false }),
    supabase.from("attendees").select("id", { count: "exact", head: true }),
  ]);

  const attendees = (attendeesRes.data ?? []) as AttendeeRow[];
  const orders = (ordersRes.data ?? []) as ShoeOrderRow[];
  const attendeeCount = attendeeCountRes.count ?? attendees.length;

  const offShelfCount = orders.filter((o) => o.order_type === "BOUGHT_OFF_SHELF").length;
  const modificationCount = orders.filter((o) => o.order_type === "MODIFICATION").length;

  return (
    <AdminDashboard
      attendees={attendees}
      orders={orders}
      metrics={{
        attendees: attendeeCount,
        offShelf: offShelfCount,
        modifications: modificationCount,
      }}
    />
  );
}
