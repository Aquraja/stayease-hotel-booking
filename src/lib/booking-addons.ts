export const BOOKING_ADDONS = [
  { id: "mini-fridge", name: "Mini fridge / minibar", description: "A chilled selection in your room.", price: 50_000, billing: "one-time" },
  { id: "extra-bedding", name: "Extra pillow & bedding set", description: "Additional pillows and bedding for your stay.", price: 30_000, billing: "one-time" },
  { id: "extra-bed", name: "Extra bed / rollaway", description: "An additional rollaway bed.", price: 150_000, billing: "per-night" },
  { id: "airport-pickup", name: "Airport pickup transfer", description: "One-way pickup to the hotel.", price: 200_000, billing: "one-time" },
  { id: "early-check-in", name: "Early check-in", description: "Check in before 2:00 PM, subject to availability.", price: 100_000, billing: "one-time" },
  { id: "late-check-out", name: "Late check-out", description: "Check out after 12:00 PM, subject to availability.", price: 100_000, billing: "one-time" },
  { id: "breakfast-delivery", name: "In-room breakfast delivery", description: "Breakfast delivered to your room each morning.", price: 75_000, billing: "per-night" },
  { id: "romantic-decoration", name: "Romantic room decoration", description: "Flowers and candles arranged in your room.", price: 250_000, billing: "one-time", note: "Popular for Honeymoon Suite" },
] as const;

export type BookingAddonId = (typeof BOOKING_ADDONS)[number]["id"];

export type BookingOrderSnapshot = {
  nights: number;
  roomSubtotal: number;
  selectedAddons: { id: BookingAddonId; name: string; price: number; billing: "one-time" | "per-night"; lineTotal: number }[];
  addonsSubtotal: number;
  subtotal: number;
  tax: number;
  total: number;
};

export function calculateBookingOrder(roomRate: number, nights: number, addonIds: readonly string[]): BookingOrderSnapshot {
  const uniqueIds = [...new Set(addonIds)];
  const selectedAddons = BOOKING_ADDONS.filter((addon) => uniqueIds.includes(addon.id)).map((addon) => ({
    id: addon.id,
    name: addon.name,
    price: addon.price,
    billing: addon.billing,
    lineTotal: addon.price * (addon.billing === "per-night" ? nights : 1),
  }));
  const roomSubtotal = roomRate * nights;
  const addonsSubtotal = selectedAddons.reduce((sum, addon) => sum + addon.lineTotal, 0);
  const subtotal = roomSubtotal + addonsSubtotal;
  const tax = Math.round(subtotal * 0.1);

  return { nights, roomSubtotal, selectedAddons, addonsSubtotal, subtotal, tax, total: subtotal + tax };
}

export function readBookingOrderSnapshot(metadata: string | null | undefined): BookingOrderSnapshot | null {
  if (!metadata) return null;
  try {
    const parsed: unknown = JSON.parse(metadata);
    if (!parsed || typeof parsed !== "object" || !("order" in parsed)) return null;
    const order = (parsed as { order: unknown }).order;
    if (!order || typeof order !== "object" || !("total" in order) || typeof (order as { total?: unknown }).total !== "number") return null;
    return order as BookingOrderSnapshot;
  } catch {
    return null;
  }
}
