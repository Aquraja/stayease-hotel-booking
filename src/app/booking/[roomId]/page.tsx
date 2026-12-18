import { redirect } from "next/navigation";

export default function LegacyRoomDetailPage({
  params,
  searchParams,
}: {
  params: { roomId: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const query = new URLSearchParams();
  query.set("roomId", params.roomId);
  for (const key of ["checkInDate", "checkOutDate", "guests"]) {
    const value = searchParams[key];
    if (typeof value === "string") query.set(key, value);
  }
  redirect(`/booking?${query.toString()}`);
}
