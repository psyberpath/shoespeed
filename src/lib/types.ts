export type AttendeeRow = {
  id: string;
  full_name: string;
  whatsapp_number: string;
  call_number: string;
  email: string;
  created_at: string;
};

export type ShoeOrderRow = {
  id: string;
  customer_identifier: string;
  order_type: "BOUGHT_OFF_SHELF" | "MODIFICATION";
  photo_url: string | null;
  notes: string;
  created_at: string;
};
