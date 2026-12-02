import { Finding } from "@/contract";
import { SeverityBadge } from "@/parts/shared/SeverityBadge";
import { RULE_LABELS } from "@/parts/dashboard/ruleLabels";

interface DetailsPanelProps {
  finding: Finding | null;
}

/**
 * Stub DetailsPanel showing:
 * - Selected finding's title (rule label)
 * - SeverityBadge
 * - IPs list
 *
 * Full panel comes in chunk B.
 */
export function DetailsPanel({ finding }: DetailsPanelProps) {
  if (!finding) {
    return (
      <div className="border-l border-hairline px-6 py-6 h-full flex items-center justify-center">
        <p className="font-mono text-xs text-text-dim text-center">
          Select a finding to view details
        </p>
      </div>
    );
  }

  return (
    <div className="border-l border-hairline px-6 py-6 h-full overflow-y-auto">
      {/* Title with severity badge */}
      <div className="flex items-start gap-3 mb-6">
        <SeverityBadge severity={finding.severity} size={24} />
        <div className="flex-1">
          <h2 className="font-display italic text-xl text-text leading-tight">
            {RULE_LABELS[finding.rule as keyof typeof RULE_LABELS] || finding.rule}
          </h2>
        </div>
      </div>

      {/* IPs */}
      <div className="mb-6">
        <div className="font-mono text-xs text-text-dim uppercase mb-2">IPs ({finding.ips.length})</div>
        <div className="space-y-1 font-mono text-sm text-text">
          {finding.ips.map((ip) => (
            <div key={ip}>{ip}</div>
          ))}
        </div>
      </div>

      {/* Placeholder for full panel */}
      <div className="font-mono text-xs text-text-dim">
        (Full details panel coming in chunk B)
      </div>
    </div>
  );
}
