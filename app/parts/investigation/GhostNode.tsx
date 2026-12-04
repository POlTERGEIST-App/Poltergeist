import { memo, useState } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { formatAddress } from "@/format";

interface GhostNodeData {
  ip: string;
  severity?: "high" | "medium" | "low";
  rule?: string;
  isFlagged?: boolean;
  isSelected?: boolean;
  zoom?: number;
}

/**
 * Custom node for the graph.
 * Flagged: orange core (r=7) + thin ring (r=26) + pulsing halo (r=40) + always-visible label
 * Normal: 10px --text-dim dot + label on hover
 * Selected: extra outer orange ring
 */
export const GhostNode = memo(
  ({ data, selected, isConnectable }: NodeProps) => {
    const nodeData = data as unknown as GhostNodeData;
    const {
      ip = "",
      severity,
      rule,
      isFlagged,
      isSelected,
      zoom = 1,
    } = nodeData || {};
    const [showLabel, setShowLabel] = useState(false);
    const shortIp = formatAddress(ip);

    const shouldShowLabel = showLabel || isSelected || selected;

    if (isFlagged) {
      return (
        <div
          className="relative"
          onMouseEnter={() => setShowLabel(true)}
          onMouseLeave={() => setShowLabel(false)}
        >
          {/* Invisible handles */}
          <Handle
            type="target"
            position={Position.Top}
            isConnectable={isConnectable}
            style={{ opacity: 0, pointerEvents: "none" }}
          />
          <Handle
            type="source"
            position={Position.Bottom}
            isConnectable={isConnectable}
            style={{ opacity: 0, pointerEvents: "none" }}
          />

          {/* Pulsing halo (r=40) */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              width: 80,
              height: 80,
              left: -40,
              top: -40,
              background:
                "radial-gradient(circle, rgba(255,159,107,0.2) 0%, transparent 70%)",
              animation: "pulse-halo 6s ease-in-out infinite",
            }}
          />

          {/* Thin wireframe ring (r=26) */}
          <svg
            width="52"
            height="52"
            viewBox="0 0 52 52"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          >
            <circle
              cx="26"
              cy="26"
              r="26"
              stroke="var(--accent)"
              strokeWidth="1"
              fill="none"
            />
          </svg>

          {/* Orange core (r=7) */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ width: 14, height: 14, backgroundColor: "var(--accent)" }}
          />

          {/* Selection ring */}
          {(isSelected || selected) && (
            <svg
              width="62"
              height="62"
              viewBox="0 0 62 62"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <circle
                cx="31"
                cy="31"
                r="31"
                stroke="var(--accent)"
                strokeWidth="1"
                fill="none"
              />
            </svg>
          )}

          {/* Always-visible mono label underneath */}
          <div
            className="absolute top-full mt-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-xs text-text pointer-events-none"
            style={{ fontSize: "10px", letterSpacing: "0.08em" }}
            title={ip}
          >
            {shortIp}
          </div>

          <style>{`
          @keyframes pulse-halo {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 0.1; }
          }
          @media (prefers-reduced-motion: reduce) {
            [style*="pulse-halo"] {
              animation: none !important;
              opacity: 0 !important;
            }
          }
        `}</style>
        </div>
      );
    }

    // Normal node: 10px --text-dim dot
    return (
      <div
        className="relative"
        onMouseEnter={() => setShowLabel(true)}
        onMouseLeave={() => setShowLabel(false)}
      >
        {/* Invisible handles */}
        <Handle
          type="target"
          position={Position.Top}
          isConnectable={isConnectable}
          style={{ opacity: 0, pointerEvents: "none" }}
        />
        <Handle
          type="source"
          position={Position.Bottom}
          isConnectable={isConnectable}
          style={{ opacity: 0, pointerEvents: "none" }}
        />

        {/* 10px dot */}
        <div
          className="rounded-full"
          style={{ width: 10, height: 10, backgroundColor: "var(--text-dim)" }}
        />

        {/* Label on hover/focus */}
        {shouldShowLabel && (
          <div
            className="absolute top-full mt-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-xs text-text pointer-events-none"
            style={{ fontSize: "10px", letterSpacing: "0.08em" }}
            title={ip}
          >
            {shortIp}
          </div>
        )}
      </div>
    );
  },
);

GhostNode.displayName = "GhostNode";
