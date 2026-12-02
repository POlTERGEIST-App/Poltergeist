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

  // Compute evenly spaced X-axis ticks (5 ticks total)
  const xTicks = useMemo(() => {
    if (chartData.length === 0) return [];
    const minTime = Math.min(...chartData.map((d) => d.timestamp));
    const maxTime = Math.max(...chartData.map((d) => d.timestamp));
    const tickCount = 5;
    const ticks: number[] = [];
    for (let i = 0; i < tickCount; i++) {
      const fraction = i / (tickCount - 1);
      ticks.push(minTime + fraction * (maxTime - minTime));
    }
    return ticks;
  }, [chartData]);

  const xDomain = useMemo(() => {
    if (chartData.length === 0) return [0, 1];
    const minTime = Math.min(...chartData.map((d) => d.timestamp));
    const maxTime = Math.max(...chartData.map((d) => d.timestamp));
    return [minTime, maxTime];
  }, [chartData]);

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

            {/* X-axis with time-based domain and evenly spaced ticks */}
            <XAxis
              dataKey="timestamp"
              type="number"
              domain={xDomain}
              ticks={xTicks}
              tickFormatter={(ms: number) =>
                formatClock(new Date(ms).toISOString())
              }
              tick={{
                fontSize: 10,
                fill: "var(--text-dim)",
                fontFamily: "Geist Mono, monospace",
              }}
              tickLine={false}
              axisLine={{ stroke: "var(--hairline)", strokeWidth: 1 }}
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
              labelFormatter={(label: number) =>
                formatClock(new Date(label).toISOString())
              }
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
