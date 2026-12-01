import { useMemo } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  ReferenceArea,
} from "recharts";
import { ActivityBucket } from "@/contract";
import { formatClock } from "@/format";

interface ActivityChartProps {
  data: ActivityBucket[];
  selectedTimeRange?: [string, string]; // ISO strings
}

export function ActivityChart({ data, selectedTimeRange }: ActivityChartProps) {
  // Parse times into unix timestamps for easier comparison
  const chartData = useMemo(() => {
    return data.map((bucket) => ({
      ...bucket,
      timestamp: new Date(bucket.t).getTime(),
    }));
  }, [data]);

  // Find peak value for scaling
  const peakValue = useMemo(() => {
    return Math.max(...chartData.map((d) => d.normal + d.flagged), 1);
  }, [chartData]);

  // Build aria-label for chart summary
  const peakLabel = useMemo(() => {
    if (chartData.length === 0) return "No activity data";
    const maxBucket = chartData.reduce((prev, curr) =>
      curr.normal + curr.flagged > prev.normal + prev.flagged ? curr : prev,
    );
    const flaggedPeak = maxBucket.flagged;
    const time = formatClock(maxBucket.t);
    return `Flagged activity peaks at ${time} UTC with ${flaggedPeak} events per minute`;
  }, [chartData]);

  // SVG pattern for dotted fill on flagged series
  const dottedPatternId = "dottedFill";

  // Parse selected time range if provided
  const selectedStart = useMemo(() => {
    if (!selectedTimeRange) return null;
    return new Date(selectedTimeRange[0]).getTime();
  }, [selectedTimeRange]);

  const selectedEnd = useMemo(() => {
    if (!selectedTimeRange) return null;
    return new Date(selectedTimeRange[1]).getTime();
  }, [selectedTimeRange]);

  return (
    <div className="flex flex-col gap-6" role="img" aria-label={peakLabel}>
      {/* Chart container */}
      <div className="relative w-full" style={{ height: "260px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 20 }}
          >
            <defs>
              <pattern
                id={dottedPatternId}
                x="0"
                y="0"
                width="4"
                height="4"
                patternUnits="userSpaceOnUse"
              >
                <rect x="0" y="0" width="2" height="2" fill="var(--accent)" />
              </pattern>
            </defs>

            {/* Faint horizontal grid only */}
            <CartesianGrid
              horizontal
              vertical={false}
              stroke="var(--hairline)"
              strokeDasharray="0"
              strokeWidth={1}
            />

            {/* X-axis with ~6 max ticks, formatted HH:mm UTC */}
            <XAxis
              dataKey="t"
              tick={{
                fontSize: 10,
                fill: "var(--text-dim)",
                fontFamily: "Geist Mono, monospace",
              }}
              tickFormatter={formatClock}
              tickLine={false}
              axisLine={{ stroke: "var(--hairline)", strokeWidth: 1 }}
              minTickGap={Math.floor((chartData.length / 6) * 50)}
            />

            {/* Y-axis hidden except 2 ticks */}
            <YAxis
              tick={{
                fontSize: 10,
                fill: "var(--text-dim)",
                fontFamily: "Geist Mono, monospace",
              }}
              axisLine={false}
              tickLine={false}
              domain={[0, peakValue * 1.1]}
              ticks={[0, peakValue]}
              width={0}
            />

            {/* Normal series (warm grey, solid) */}
            <Area
              type="monotone"
              dataKey="normal"
              stroke="var(--text-dim)"
              fill="none"
              strokeWidth={1}
              isAnimationActive={false}
            />

            {/* Flagged series (orange, dotted fill) */}
            <Area
              type="monotone"
              dataKey="flagged"
              stroke="var(--accent)"
              fill={`url(#${dottedPatternId})`}
              strokeWidth={1}
              isAnimationActive={false}
            />

            {/* Optional: Shaded band for selected finding time range */}
            {selectedStart !== null && selectedEnd !== null && (
              <ReferenceArea
                x1={selectedStart}
                x2={selectedEnd}
                fill="var(--accent)"
                fillOpacity={0.05}
              />
            )}

            {/* Custom tooltip */}
            <Tooltip
              cursor={false}
              contentStyle={{
                backgroundColor: "transparent",
                border: "1px solid var(--hairline)",
                borderRadius: "2px",
                padding: "8px",
                fontFamily: "Geist Mono, monospace",
                fontSize: "11px",
                color: "var(--text)",
              }}
              labelFormatter={(label: string) => formatClock(label)}
              formatter={(value: number, name: string) => {
                const displayName = name === "normal" ? "normal" : "flagged";
                return [
                  `${displayName} ${(value as number).toLocaleString()}`,
                  "",
                ];
              }}
              labelStyle={{ color: "var(--text-dim)" }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Visually hidden table for accessibility */}
      <table className="sr-only">
        <caption>Activity over time (UTC)</caption>
        <thead>
          <tr>
            <th>Time (UTC)</th>
            <th>Normal Events</th>
            <th>Flagged Events</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {chartData.map((row, idx) => (
            <tr key={idx}>
              <td>{formatClock(row.t)}</td>
              <td>{row.normal}</td>
              <td>{row.flagged}</td>
              <td>{row.normal + row.flagged}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
