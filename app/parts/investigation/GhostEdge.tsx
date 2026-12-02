import { memo } from "react";
import {
  EdgeProps,
  getBezierPath,
  BaseEdge,
} from "@xyflow/react";

export const GhostEdge = memo(
  ({ sourceX, sourceY, targetX, targetY, data }: EdgeProps) => {
    const edgeData = data as any;
    const { count = 1, isFlagged } = edgeData || {};

    const [edgePath] = getBezierPath({
      sourceX,
      sourceY,
      targetX,
      targetY,
    });

    const width = isFlagged
      ? Math.max(1, Math.min(3, 1 + Math.log((count || 1) + 1) * 0.5))
      : 1;

    if (isFlagged) {
      return (
        <BaseEdge
          path={edgePath}
          style={{
            stroke: "var(--accent)",
            strokeWidth: width,
            strokeDasharray: "5 4",
            animation: "dash-flow 0.5s linear infinite",
          } as any}
        />
      );
    }

    return (
      <BaseEdge
        path={edgePath}
        style={{
          stroke: "var(--hairline)",
          strokeWidth: 1,
          opacity: 0.45,
        }}
      />
    );
  }
);

GhostEdge.displayName = "GhostEdge";
