import { RoomDetail } from "@/components/room/RoomDetail";
import { SiteLayout } from "@/components/common/SiteLayout";

export default function RoomDetailPage({ params }: { params: { id: string } }) {
  return <SiteLayout><RoomDetail roomId={params.id} /></SiteLayout>;
}
