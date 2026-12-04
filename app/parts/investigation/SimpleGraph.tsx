import { Finding, GraphEdge } from "@/contract";
import { useState } from "react";
import { formatAddress } from "@/format";

interface SimpleGraphProps {
  findings: Finding[];
  graphEdges: GraphEdge[];
  selectedFindingId: string | null;
  onSelectFinding: (findingId: string) => void;
  showAll: boolean;
}

/**
 * Simplified graph placeholder - renders findings as buttons.
 * Full React Flow graph comes in later iteration.
 */
export function SimpleGraph({
  findings,
  graphEdges,
  selectedFindingId,
  onSelectFinding,
  showAll,
}: SimpleGraphProps) {
  return (
    <div className="p-6 h-full flex flex-col gap-6 overflow-y-auto">
      <div className="text-sm text-text-dim font-mono">
        {graphEdges.length} connections · {findings.length} findings
      </div>

      <div className="space-y-2">
        {findings.map((finding) => (
          <button
            key={finding.id}
            onClick={() => onSelectFinding(finding.id)}
            className={`w-full text-left px-4 py-2 rounded border transition-colors ${
              selectedFindingId === finding.id
                ? "border-accent bg-glass text-text"
                : "border-hairline text-text-dim hover:text-text"
            }`}
          >
            <div className="font-mono text-xs">{finding.ips.map((ip) => formatAddress(ip)).join(", ")}</div>
            <div className="text-sm">{finding.reason}</div>
          </button>
        ))}
      </div>

      <div className="text-xs text-text-ghost mt-auto">
        (Full interactive graph coming soon)
      </div>
    </div>
  );
}
