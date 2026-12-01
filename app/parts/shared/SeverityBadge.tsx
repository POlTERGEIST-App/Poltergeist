import { Severity } from "@/contract";

interface SeverityBadgeProps {
  severity: Severity;
  size?: number; // default 24
}

export function SeverityBadge({ severity, size = 24 }: SeverityBadgeProps) {
  const radius = size / 2;
  const cx = size / 2;
  const cy = size / 2;
  const ringRadius = radius - 3;

  if (severity === "high") {
    // HIGH: filled orange disc
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={cx}
          cy={cy}
          r={ringRadius}
          fill="var(--accent)"
          aria-hidden="true"
        />
      </svg>
    );
  }

  if (severity === "medium") {
    // MED: half-filled disc (left half filled)
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <mask id={`half-mask-${severity}`}>
            <rect x="0" y="0" width={cx} height={size} fill="white" />
          </mask>
        </defs>
        {/* Outline ring */}
        <circle
          cx={cx}
          cy={cy}
          r={ringRadius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          aria-hidden="true"
        />
        {/* Left half fill */}
        <circle
          cx={cx}
          cy={cy}
          r={ringRadius}
          fill="var(--accent)"
          mask={`url(#half-mask-${severity})`}
          aria-hidden="true"
        />
      </svg>
    );
  }

  // LOW: hollow ring
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={cx}
        cy={cy}
        r={ringRadius}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.5"
        aria-hidden="true"
      />
    </svg>
  );
}
