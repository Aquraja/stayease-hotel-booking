import { BrowseRooms } from "@/components/room/BrowseRooms";
import { SiteLayout } from "@/components/common/SiteLayout";

type BrowseSearchParams = Record<string, string | string[] | undefined>;

export default function BrowsePage({ searchParams }: { searchParams: BrowseSearchParams }) {
  const value = (key: string) => {
    const item = searchParams[key];
    return typeof item === "string" ? item : "";
  };
  return <SiteLayout><BrowseRooms initialSearch={{ checkInDate: value("checkInDate"), checkOutDate: value("checkOutDate"), guests: value("guests") }} /></SiteLayout>;
}
