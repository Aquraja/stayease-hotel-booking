import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/Card";

type StatsCardProps = {
  title: string;
  value: number;
  change?: number;
  changeType?: "increase" | "decrease";
  changePeriod?: string;
  description?: string;
  formatValue?: (value: number) => string;
};

export function StatsCard({
  title,
  value,
  change,
  changeType,
  changePeriod = "this month",
  description,
  formatValue = (currentValue) => currentValue.toLocaleString(),
}: StatsCardProps) {
  const isIncrease = changeType === "increase";

  return (
    <Card className="admin-card-enter min-h-[124px] rounded-xl border-[#E8E0D3] p-5 shadow-[0_8px_24px_rgba(54,44,31,.05)] sm:p-5">
      <div>
        <p className="text-[13px] font-medium text-[#716B61]">{title}</p>
      </div>
      <p className="mt-3 text-[28px] font-bold tracking-tight text-[#29251F]">
        {formatValue(value)}
      </p>
      {change !== undefined && changeType ? (
        <p className={`mt-2 flex items-center gap-1 text-[11px] font-medium ${isIncrease ? "text-[#637B5C]" : "text-[#A24E43]"}`}>
          {isIncrease ? (
            <ArrowUpRight aria-hidden="true" size={17} />
          ) : (
            <ArrowDownRight aria-hidden="true" size={17} />
          )}
          {isIncrease ? "+" : "-"}
          {Math.abs(change).toLocaleString(undefined, { maximumFractionDigits: 1 })}% {changePeriod}
        </p>
      ) : description ? (
        <p className="mt-2 text-[11px] text-[#777168]">{description}</p>
      ) : null}
    </Card>
  );
}
