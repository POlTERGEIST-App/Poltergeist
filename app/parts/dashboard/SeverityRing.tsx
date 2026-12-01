interface SeverityRingProps {
  high: number;
  medium: number;
  low: number;
  total: number;
}

export function SeverityRing({
  high,
  medium,
  low,
  total,
}: SeverityRingProps) {
  const DOT_COUNT = 60;
  const radius = 70;
  const dotRadius = 4;

  // Calculate proportions
  const highCount = Math.round((high / total) * DOT_COUNT);
  const mediumCount = Math.round((medium / total) * DOT_COUNT);
  const lowCount = Math.round((low / total) * DOT_COUNT);
  const noneCount = Math.max(0, DOT_COUNT - highCount - mediumCount - lowCount);

  // Generate dot positions
  const dots = [];
  for (let i = 0; i < DOT_COUNT; i++) {
    const angle = (i / DOT_COUNT) * Math.PI * 2 - Math.PI / 2;
    const x = 100 + radius * Math.cos(angle);
    const y = 100 + radius * Math.sin(angle);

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
      className="flex flex-col items-center justify-center"
      role="img"
      aria-label={ariaLabel}
    >
      {/* Dot ring SVG */}
      <svg
        width="200"
        height="200"
        viewBox="0 0 200 200"
        className="mb-6"
        aria-hidden="true"
      >
        {/* Background circle */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="var(--hairline)"
          strokeWidth="1"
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
                strokeWidth="1"
                opacity="0.5"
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
                strokeWidth="1"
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
                strokeWidth="1"
              />
            );
          }
        })}

        {/* Center number */}
        <text
          x="100"
          y="110"
          textAnchor="middle"
          dominantBaseline="middle"
          className="font-display"
          style={{
            fontSize: "clamp(32px, 4vw, 48px)",
            fill: "var(--text)",
          }}
        >
          {total}
        </text>
      </svg>

      {/* Legend */}
      <div className="flex flex-col gap-2 text-sm">
        {high > 0 && (
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 12 12">
              <circle cx="6" cy="6" r="5" fill="var(--accent)" />
            </svg>
            <span className="font-mono text-xs text-text-dim">{high}</span>
          </div>
        )}
        {medium > 0 && (
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 12 12">
              <circle
                cx="6"
                cy="6"
                r="5"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1"
                opacity="0.5"
              />
            </svg>
            <span className="font-mono text-xs text-text-dim">{medium}</span>
          </div>
        )}
        {low > 0 && (
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 12 12">
              <circle
                cx="6"
                cy="6"
                r="5"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1"
              />
            </svg>
            <span className="font-mono text-xs text-text-dim">{low}</span>
          </div>
        )}
      </div>
    </div>
  );
}
