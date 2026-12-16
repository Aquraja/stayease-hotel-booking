import { LoadingSpinner } from "@/components/ui/Feedback";

export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16">
      <LoadingSpinner label="Memuat StayEase..." />
    </main>
  );
}
