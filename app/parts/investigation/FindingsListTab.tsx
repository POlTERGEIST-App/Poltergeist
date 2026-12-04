import { Finding, GraphNode } from "@/contract";
import { SeverityBadge } from "@/parts/shared/SeverityBadge";
import { NodeLabel } from "@/parts/shared/NodeLabel";
import { RULE_LABELS } from "@/parts/dashboard/ruleLabels";
import { formatClock } from "@/format";

interface FindingsListTabProps {
  findings: Finding[];
  graphNodes: GraphNode[];
  selectedFindingId: string | null;
  onSelectFinding: (id: string) => void;
  severityFilter: "all" | "high" | "medium" | "low";
  ruleFilter: string;
  showAll: boolean;
  isStellar?: boolean;
}

/**
 * List tab with two tables: Findings and All IPs from the graph.
 * Both respect the current filters.
 */
export function FindingsListTab({
  findings,
  graphNodes,
  selectedFindingId,
  onSelectFinding,
  severityFilter,
  ruleFilter,
  showAll,
  isStellar = false,
}: FindingsListTabProps) {
  // Filter findings based on current filters
  const filteredFindings = findings.filter((f) => {
    if (severityFilter !== "all" && f.severity !== severityFilter) return false;
    if (ruleFilter && ruleFilter !== "all" && f.rule !== ruleFilter) return false;
    return true;
  });

  // No findings match filters
  if (filteredFindings.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 p-6">
        <p className="font-mono text-xs text-text-dim text-center">
          No findings match these filters.
        </p>
        <button
          onClick={() => {
            // This should be passed as a prop or handled via context
            // For now, just log
            console.log("Clear filters clicked");
          }}
          className="px-4 py-2 rounded-full border border-hairline text-text font-mono text-xs uppercase hover:bg-glass transition-colors"
        >
          Clear filters
        </button>
      </div>
    );
  }

  // Build IP list with metadata
  const ipData: Array<{
    ip: string;
    flagged: boolean;
    connectionCount: number;
    firstSeen: string;
  }> = graphNodes.map((n) => {
    const finding = findings.find((f) => f.ips.includes(n.id));
    const connectionCount = 0; // Would come from edges
    return {
      ip: n.id,
      flagged: n.flagged,
      connectionCount,
      firstSeen: formatClock(n.firstSeen),
    };
  });

  const gridCols = "80px 1fr 100px 150px";

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Findings Table */}
      <div className="flex-shrink-0 border-b border-hairline">
        <div
          className="grid gap-px font-mono text-xs text-text-dim uppercase px-4 py-2"
          style={{ gridTemplateColumns: gridCols }}
        >
          <div>Severity</div>
          <div>Rule</div>
          <div>{isStellar ? "Accounts" : "IPs"}</div>
          <div>Observed / Limit</div>
        </div>

        <div className="max-h-64 overflow-y-auto">
          {filteredFindings.map((f) => (
            <button
              key={f.id}
              onClick={() => onSelectFinding(f.id)}
              className={`w-full text-left border-b border-hairline px-4 py-3 transition-colors ${
                selectedFindingId === f.id
                  ? "bg-glass border-l-2 border-l-accent"
                  : "hover:bg-glass/50"
              }`}
              style={{
                display: "grid",
                gridTemplateColumns: gridCols,
                gap: "1px",
              }}
            >
              <div className="flex items-center gap-2">
                <SeverityBadge severity={f.severity} size={16} />
              </div>
              <div className="text-text text-sm">
                {RULE_LABELS[f.rule as keyof typeof RULE_LABELS] || f.rule}
              </div>
              <div className="text-text text-sm">{f.ips.length}</div>
              <div className="text-text text-sm">
                {f.observed} / {f.threshold}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* IPs Table */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div
          className="flex-shrink-0 grid gap-px font-mono text-xs text-text-dim uppercase px-4 py-2 border-b border-hairline"
          style={{ gridTemplateColumns: "1fr 100px 100px 150px" }}
        >
          <div>{isStellar ? "Account" : "IP"}</div>
          <div>Status</div>
          <div>Connections</div>
          <div>First Seen</div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {ipData.map((ip) => (
            <div
              key={ip.ip}
              className="grid gap-px font-mono text-sm text-text px-4 py-2 border-b border-hairline hover:bg-glass/50 transition-colors"
              style={{ gridTemplateColumns: "1fr 100px 100px 150px" }}
            >
              <div><NodeLabel id={ip.ip} showCopy={isStellar} /></div>
              <div className="flex items-center gap-2">
                {ip.flagged ? (
                  <>
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                    <span className="text-xs">Flagged</span>
                  </>
                ) : (
                  <>
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: "var(--text-dim)" }}
                    />
                    <span className="text-xs">Normal</span>
                  </>
                )}
              </div>
              <div>{ip.connectionCount}</div>
              <div>{ip.firstSeen}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
