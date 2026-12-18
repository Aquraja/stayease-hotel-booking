import { BrowseRooms } from "@/components/room/BrowseRooms";
import { SiteLayout } from "@/components/common/SiteLayout";

type RoomsSearchParams = Record<string, string | string[] | undefined>;

export default function RoomsPage({ searchParams }: { searchParams: RoomsSearchParams }) {
  const value = (key: string) => {
    const item = searchParams[key];
    return typeof item === "string" ? item : "";
  };

  return (
    <SiteLayout>
      <BrowseRooms
        initialSearch={{
          checkInDate: value("checkInDate"),
          checkOutDate: value("checkOutDate"),
          guests: value("guests") || "2",
        }}
      />
    </SiteLayout>
  );
}