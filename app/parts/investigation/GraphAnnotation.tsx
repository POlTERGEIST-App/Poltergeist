import { ReactNode } from "react";
import { formatAddress } from "@/format";

interface GraphAnnotationProps {
  x: number;
  y: number;
  ip: string;
  rule: string;
  observed: number;
  threshold: number;
}

export function GraphAnnotation({
  x,
  y,
  ip,
  rule,
  observed,
  threshold,
}: GraphAnnotationProps): ReactNode {
  const DOT_SIZE = 12;
  const LEADER_LENGTH = 44;
  const CAPTION_OFFSET_X = 8;
  const CAPTION_OFFSET_Y = -6;

  // Calculate leader line end position (diagonal up-right at ~45deg)
  const leaderAngle = Math.PI * 0.75; // 135 degrees
  const leaderEndX = x + Math.cos(leaderAngle) * LEADER_LENGTH;
  const leaderEndY = y + Math.sin(leaderAngle) * LEADER_LENGTH;

  const captionX = leaderEndX + CAPTION_OFFSET_X;
  const captionY = leaderEndY + CAPTION_OFFSET_Y;

  return (
    <g data-testid="graph-annotation" pointerEvents="none">
      {/* Orange dot at node */}
      <circle
        cx={x}
        cy={y}
        r={DOT_SIZE / 2}
        fill="var(--accent)"
        opacity={0.9}
      />

      {/* Hairline leader to caption */}
      <line
        x1={x}
        y1={y}
        x2={leaderEndX}
        y2={leaderEndY}
        stroke="var(--accent)"
        strokeWidth={1}
        opacity={0.6}
      />

      {/* Caption text: IP · RULE* · observed/threshold */}
      <text
        x={captionX}
        y={captionY}
        className="font-mono text-xs fill-accent"
        style={{
          fontSize: "11px",
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.12em",
          fill: "var(--accent)",
          textAnchor: "start",
          dominantBaseline: "middle",
          pointerEvents: "none",
        }}
      >
        {formatAddress(ip)}
        {" · "}
        {rule}
        {"* · "}
        {observed}
        {"/"}
        {threshold}
      </text>
    </g>
  );
}
