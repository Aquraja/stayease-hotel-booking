import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";

export function RoleDashboard({ title, description }: { title: string; description: string }) {
  return (
    <SiteLayout>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-800">StayEase</p>
        <h1 className="mt-2 text-3xl font-bold">{title}</h1>
        <Card className="mt-7 max-w-3xl p-6">
          <p className="text-slate-700">{description}</p>
          <p className="mt-3 text-sm text-slate-500">Fitur operasional untuk peran ini dapat dikelola dari area ini.</p>
        </Card>
      </main>
    </SiteLayout>
  );
}
