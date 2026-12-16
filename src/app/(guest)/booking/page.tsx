import { BookingForm } from "@/components/booking/BookingForm";
import { SiteLayout } from "@/components/common/SiteLayout";

type SearchParams = Record<string, string | string[] | undefined>;

export default function BookingPage({ searchParams }: { searchParams: SearchParams }) {
  const value = (key: string) => {
    const item = searchParams[key];
    return typeof item === "string" ? item : "";
  };
  return (
    <SiteLayout>
      <BookingForm
        roomId={value("roomId")}
        checkInDate={value("checkInDate")}
        checkOutDate={value("checkOutDate")}
        guests={value("guests")}
      />
    </SiteLayout>
  );
}
