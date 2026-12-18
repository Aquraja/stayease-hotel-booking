export type TrendPoint = {
  date: string;
  value: number;
};

type TrendChartProps = {
  data: TrendPoint[];
  ariaLabel: string;
  emptyMessage: string;
  valueFormatter?: (value: number) => string;
  tickFormatter?: (value: number) => string;
};

const chartWidth = 720;
const chartHeight = 230;
const padding = { top: 14, right: 12, bottom: 34, left: 52 };
const tickCount = 4;

function formatDateLabel(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export function TrendChart({
  data,
  ariaLabel,
  emptyMessage,
  valueFormatter = (value) => value.toLocaleString(),
  tickFormatter = (value) => value.toLocaleString(),
}: TrendChartProps) {
  const plotWidth = chartWidth - padding.left - padding.right;
  const plotHeight = chartHeight - padding.top - padding.bottom;
  const maxValue = Math.max(0, ...data.map((point) => point.value));
  const scaleMax = Math.max(4, Math.ceil(maxValue / tickCount) * tickCount);
  const slotWidth = data.length ? plotWidth / data.length : plotWidth;
  const barWidth = Math.max(1, Math.min(22, slotWidth * 0.64));
  const labelStep = Math.max(1, Math.ceil(data.length / 7));
  const hasActivity = data.some((point) => point.value > 0);

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="mt-4 overflow-hidden rounded-lg border border-[#EEE6D7] bg-[#FFFEFC] px-2 py-2"
    >
      {hasActivity ? (
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-[210px] w-full sm:h-[230px]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: tickCount + 1 }, (_, index) => {
            const value = (scaleMax / tickCount) * (tickCount - index);
            const y = padding.top + (plotHeight / tickCount) * index;

            return (
              <g key={index}>
                <line
                  x1={padding.left}
                  x2={chartWidth - padding.right}
                  y1={y}
                  y2={y}
                  stroke="#EAE4D9"
                  strokeDasharray={index === tickCount ? undefined : "3 5"}
                />
                <text
                  x={padding.left - 9}
                  y={y + 4}
                  textAnchor="end"
                  fill="#8A8379"
                  fontSize="11"
                >
                  {tickFormatter(value)}
                </text>
              </g>
            );
          })}
          <line
            x1={padding.left}
            x2={padding.left}
            y1={padding.top}
            y2={padding.top + plotHeight}
            stroke="#D8D0C2"
          />
          {data.map((point, index) => {
            const value = Math.max(0, point.value);
            const barHeight = (value / scaleMax) * plotHeight;
            const x = padding.left + index * slotWidth + (slotWidth - barWidth) / 2;
            const y = padding.top + plotHeight - barHeight;
            const showLabel = index % labelStep === 0 || index === data.length - 1;

            return (
              <g key={point.date}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={Math.min(4, barWidth / 2)}
                  fill="#A7833F"
                  opacity={value ? 0.92 : 0}
                >
                  <title>{`${formatDateLabel(point.date)}: ${valueFormatter(value)}`}</title>
                </rect>
                {showLabel && (
                  <text
                    x={padding.left + index * slotWidth + slotWidth / 2}
                    y={chartHeight - 9}
                    textAnchor="middle"
                    fill="#8A8379"
                    fontSize="10"
                  >
                    {formatDateLabel(point.date)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      ) : (
        <div className="flex h-[210px] items-center justify-center px-4 text-center sm:h-[230px]">
          <span className="rounded-full border border-[#E8E0D3] bg-white px-4 py-2 text-sm text-[#716B61] shadow-sm">
            {emptyMessage}
          </span>
        </div>
      )}
    </div>
  );
}
