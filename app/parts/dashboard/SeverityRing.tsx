import { SeverityBadge } from "@/parts/shared/SeverityBadge";

interface SeverityRingProps {
  high: number;
  medium: number;
  low: number;
  total: number;
}

export function SeverityRing({ high, medium, low, total }: SeverityRingProps) {
  const DOT_COUNT = 60;
  const ringRadius = 100;
  const dotRadius = 4;
  const strokeWidth = 1;

  // Calculate SVG size to prevent clipping
  const padding = dotRadius + strokeWidth + 2;
  const svgSize = 2 * (ringRadius + padding);
  const center = svgSize / 2;

  // Calculate proportions (guarantee 1 dot per non-zero severity)
  let highCount = Math.round((high / total) * DOT_COUNT) || (high > 0 ? 1 : 0);
  let mediumCount =
    Math.round((medium / total) * DOT_COUNT) || (medium > 0 ? 1 : 0);
  let lowCount = Math.round((low / total) * DOT_COUNT) || (low > 0 ? 1 : 0);

  // Adjust if total exceeds DOT_COUNT
  const sumCount = highCount + mediumCount + lowCount;
  if (sumCount > DOT_COUNT) {
    const scale = DOT_COUNT / sumCount;
    highCount = Math.max(high > 0 ? 1 : 0, Math.round(highCount * scale));
    mediumCount = Math.max(medium > 0 ? 1 : 0, Math.round(mediumCount * scale));
    lowCount = Math.max(low > 0 ? 1 : 0, Math.round(lowCount * scale));
  }

  const noneCount = Math.max(0, DOT_COUNT - highCount - mediumCount - lowCount);

  // Generate dot positions, starting from 12 o'clock, going clockwise
  const dots = [];
  for (let i = 0; i < DOT_COUNT; i++) {
    const angle = (i / DOT_COUNT) * Math.PI * 2 - Math.PI / 2;
    const x = center + ringRadius * Math.cos(angle);
    const y = center + ringRadius * Math.sin(angle);

    let type: "high" | "medium" | "low" | "none" = "none";
    if (i < highCount) {
      type = "high";
    } else if (i < highCount + mediumCount) {
      type = "medium";
    } else if (i < highCount + mediumCount + lowCount) {
      type = "low";
    }

    dots.push({ x, y, type });
  }

  const ariaLabel = `${high} high, ${medium} medium, ${low} low findings`;

  return (
    <div
      className="flex flex-col lg:flex-row gap-8 items-center lg:items-start"
      role="img"
      aria-label={ariaLabel}
    >
      {/* Ring on the left */}
      <div className="flex-shrink-0">
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          overflow="visible"
          aria-hidden="true"
        >
          {/* Background circle */}
          <circle
            cx={center}
            cy={center}
            r={ringRadius}
            fill="none"
            stroke="var(--hairline)"
            strokeWidth={strokeWidth}
          />

          {/* Dots */}
          {dots.map((dot, i) => {
            const isHigh = dot.type === "high";
            const isMedium = dot.type === "medium";
            const isLow = dot.type === "low";

            if (isHigh) {
              return (
                <circle
                  key={i}
                  cx={dot.x}
                  cy={dot.y}
                  r={dotRadius}
                  fill="var(--accent)"
                />
              );
            } else if (isMedium) {
              return (
                <circle
                  key={i}
                  cx={dot.x}
                  cy={dot.y}
                  r={dotRadius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={strokeWidth}
                />
              );
            } else if (isLow) {
              return (
                <circle
                  key={i}
                  cx={dot.x}
                  cy={dot.y}
                  r={dotRadius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={strokeWidth}
                />
              );
            } else {
              return (
                <circle
                  key={i}
                  cx={dot.x}
                  cy={dot.y}
                  r={dotRadius}
                  fill="none"
                  stroke="var(--text-dim)"
                  strokeWidth={strokeWidth}
                />
              );
            }
          })}

          {/* Center number */}
          <text
            x={center}
            y={center - 8}
            textAnchor="middle"
            dominantBaseline="middle"
            className="font-display"
            style={{
              fontSize: "48px",
              fontWeight: 400,
              fill: "var(--text)",
              lineHeight: 1,
            }}
          >
            {total}
          </text>

          {/* Center label below number */}
          <text
            x={center}
            y={center + 24}
            textAnchor="middle"
            dominantBaseline="middle"
            className="font-mono"
            style={{
              fontSize: "11px",
              fill: "var(--text-dim)",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            FINDINGS
          </text>
        </svg>
      </div>

      {/* Legend on the right, stacked */}
      <div className="flex flex-col gap-3">
        {high > 0 && (
          <div className="flex items-center gap-3">
            <SeverityBadge severity="high" size={20} />
            <span className="font-mono text-sm text-text-dim">HIGH</span>
            <span className="font-mono text-sm text-text ml-auto">{high}</span>
          </div>
        )}
        {medium > 0 && (
          <div className="flex items-center gap-3">
            <SeverityBadge severity="medium" size={20} />
            <span className="font-mono text-sm text-text-dim">MED</span>
            <span className="font-mono text-sm text-text ml-auto">
              {medium}
            </span>
          </div>
        )}
        {low > 0 && (
          <div className="flex items-center gap-3">
            <SeverityBadge severity="low" size={20} />
            <span className="font-mono text-sm text-text-dim">LOW</span>
            <span className="font-mono text-sm text-text ml-auto">{low}</span>
          </div>
        )}
      </div>
    </div>
  );
}
