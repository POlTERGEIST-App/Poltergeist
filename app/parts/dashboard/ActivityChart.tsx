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
} from "recharts";
import { ActivityBucket } from "@/contract";

interface ActivityChartProps {
  data: ActivityBucket[];
  selectedTimeRange?: [number, number];
}

export function ActivityChart({ data, selectedTimeRange }: ActivityChartProps) {
  // Parse times into unix timestamps for easier comparison
  const chartData = useMemo(() => {
    return data.map((bucket) => ({
      ...bucket,
      timestamp: new Date(bucket.t).getTime(),
    }));
  }, [data]);

  // Find peak value
  const peakValue = useMemo(() => {
    return Math.max(...chartData.map((d) => d.normal + d.flagged), 1);
  }, [chartData]);

  // Build aria-label for chart summary
  const peakLabel = useMemo(() => {
    if (chartData.length === 0) return "No activity data";
    const maxBucket = chartData.reduce((prev, curr) =>
      curr.normal + curr.flagged > prev.normal + prev.flagged ? curr : prev,
    );
    return `Peak activity ${(maxBucket.normal + maxBucket.flagged).toLocaleString()} events at ${maxBucket.t}`;
  }, [chartData]);

  // SVG pattern for dotted fill on flagged series
  const dottedPatternId = "dottedFill";

  return (
    <div className="flex flex-col gap-6">
      {/* Chart container with min height */}
      <div
        className="relative"
        style={{
          minHeight: "clamp(200px, 50vh, 320px)",
        }}
      >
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
            />

            {/* X-axis with ~6 max ticks */}
            <XAxis
              dataKey="t"
              tick={{
                fontSize: 10,
                fill: "var(--text-dim)",
                fontFamily: "Geist Mono",
              }}
              tickLine={false}
              axisLine={{ stroke: "var(--hairline)" }}
              minTickGap={Math.floor((chartData.length / 6) * 50)}
            />

            {/* Y-axis hidden except 2 ticks */}
            <YAxis
              tick={false}
              axisLine={false}
              tickLine={false}
              domain={[0, peakValue * 1.1]}
              ticks={[0, peakValue]}
              tickFormatter={() => ""}
            />

            {/* Normal series (warm grey, solid) */}
            <Area
              type="monotone"
              dataKey="normal"
              stroke="var(--text-dim)"
              fill="rgba(140, 137, 146, 0.1)"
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

            {/* Custom tooltip */}
            <Tooltip
              cursor={false}
              contentStyle={{
                backgroundColor: "transparent",
                border: "1px solid var(--hairline)",
                borderRadius: "2px",
                padding: "8px",
                fontFamily: "Geist Mono",
                fontSize: "11px",
                color: "var(--text)",
              }}
              formatter={(value: number) => [
                (value as number).toLocaleString(),
                "",
              ]}
            />

            {/* Optional: Shaded band for selected finding time range */}
            {selectedTimeRange && (
              <Area
                type="monotone"
                dataKey={() => peakValue * 1.1}
                fill="rgba(255, 159, 107, 0.05)"
                stroke="none"
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Visually hidden table for accessibility */}
      <div className="sr-only" role="img" aria-label={peakLabel}>
        <table>
          <caption>Activity over time</caption>
          <thead>
            <tr>
              <th>Time</th>
              <th>Normal Events</th>
              <th>Flagged Events</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((row, idx) => (
              <tr key={idx}>
                <td>{row.t}</td>
                <td>{row.normal}</td>
                <td>{row.flagged}</td>
                <td>{row.normal + row.flagged}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
