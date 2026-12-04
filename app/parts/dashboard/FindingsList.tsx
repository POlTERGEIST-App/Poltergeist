import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Finding, Severity, EvidenceRow } from "@/contract";
import { SeverityBadge } from "@/parts/shared/SeverityBadge";
import { LabelMono } from "@/parts/shared/LabelMono";
import { NodeLabel } from "@/parts/shared/NodeLabel";
import { RULE_LABELS } from "./ruleLabels";
import {
  formatRange,
  formatDate,
  formatClockSeconds,
  convertQuotes,
} from "@/format";
import { ChevronDown, ExternalLink } from "lucide-react";

interface FindingsListProps {
  findings: Finding[];
  selectedFindingId: string | null;
  onSelectFinding: (id: string) => void;
  isStellar?: boolean;
  stellarNetwork?: "testnet" | "mainnet";
}

type SeverityFilter = "all" | "high" | "medium" | "low";

const GRID_COLS = "grid-cols-[60px_1fr_1fr_1fr]";

function EvidenceTable({
  evidence,
  isStellar,
  stellarNetwork = "testnet",
}: {
  evidence: EvidenceRow[];
  isStellar: boolean;
  stellarNetwork?: "testnet" | "mainnet";
}) {
  const horizonBase =
    stellarNetwork === "mainnet"
      ? "https://horizon.stellar.org/transactions"
      : "https://horizon-testnet.stellar.org/transactions";

  if (isStellar) {
    return (
      <table className="w-full font-mono text-xs">
        <thead>
          <tr className="border-b border-hairline">
            <th className="text-left pb-2 text-text-dim">TIME</th>
            <th className="text-left pb-2 text-text-dim">FROM</th>
            <th className="text-left pb-2 text-text-dim">TO</th>
            <th className="text-left pb-2 text-text-dim">ACTION</th>
            <th className="text-left pb-2 text-text-dim">AMOUNT</th>
            <th className="text-left pb-2 text-text-dim">STATUS</th>
          </tr>
        </thead>
        <tbody>
          {evidence.slice(0, 5).map((row, idx) => (
            <tr key={idx} className="border-b border-hairline">
              <td className="py-2 text-text">
                {row.txHash ? (
                  <a
                    href={`${horizonBase}/${row.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-accent transition-colors"
                  >
                    {formatClockSeconds(row.time)}
                    <ExternalLink size={10} />
                  </a>
                ) : (
                  formatClockSeconds(row.time)
                )}
              </td>
              <td className="py-2 text-text"><NodeLabel id={row.src} /></td>
              <td className="py-2 text-text"><NodeLabel id={row.dst} /></td>
              <td className="py-2 text-text-dim">{row.action ?? "—"}</td>
              <td className="py-2 text-text">
                {row.amount ? `${row.amount} ${row.asset ?? ""}`.trim() : "—"}
              </td>
              <td className="py-2 text-text-dim">{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <table className="w-full font-mono text-xs">
      <thead>
        <tr className="border-b border-hairline">
          <th className="text-left pb-2 text-text-dim">TIME</th>
          <th className="text-left pb-2 text-text-dim">SOURCE</th>
          <th className="text-left pb-2 text-text-dim">DESTINATION</th>
          <th className="text-left pb-2 text-text-dim">PORT</th>
          <th className="text-left pb-2 text-text-dim">STATUS</th>
        </tr>
      </thead>
      <tbody>
        {evidence.slice(0, 5).map((row, idx) => (
          <tr key={idx} className="border-b border-hairline">
            <td className="py-2 text-text">{formatClockSeconds(row.time)}</td>
            <td className="py-2 text-text"><NodeLabel id={row.src} /></td>
            <td className="py-2 text-text"><NodeLabel id={row.dst} /></td>
            <td className="py-2 text-text">{row.port ?? "—"}</td>
            <td className="py-2 text-text-dim">{row.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface FindingsListProps {
  findings: Finding[];
  selectedFindingId: string | null;
  onSelectFinding: (id: string) => void;
  isStellar?: boolean;
  stellarNetwork?: "testnet" | "mainnet";
}

type SeverityFilter = "all" | "high" | "medium" | "low";

const GRID_COLS = "grid-cols-[60px_1fr_1fr_1fr]";

export function FindingsList({
  findings,
  selectedFindingId,
  onSelectFinding,
  isStellar = false,
  stellarNetwork = "testnet",
}: FindingsListProps) {
  const navigate = useNavigate();
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");

  // Default to expanding the highest severity finding
  const defaultExpandedId = useMemo(() => {
    if (findings.length === 0) return null;
    return findings[0]?.id || null; // First item in sorted list (by severity)
  }, [findings]);

  const [expandedId, setExpandedId] = useState<string | null>(
    defaultExpandedId,
  );

  // Filter findings
  const filtered = findings.filter((f) => {
    if (severityFilter === "all") return true;
    return f.severity === severityFilter;
  });

  const handleOpen = (id: string) => {
    onSelectFinding(id);
    navigate("/investigate");
  };

  const toggleExpanded = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (findings.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10 border-b border-hairline">
        <LabelMono number={3} text="FINDINGS" />
        <div className="mt-8 p-6 border border-hairline rounded-sm flex flex-col items-center gap-4">
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            className="stroke-text-ghost stroke-1 fill-none"
          >
            <circle cx="20" cy="20" r="18" />
            <path d="M20 10 v20" />
            <path d="M15 15 h10" />
          </svg>
          <p className="font-mono text-sm text-text-dim text-center">
            All quiet. No suspicious patterns found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 border-b border-hairline">
      {/* Header with filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <LabelMono number={3} text="FINDINGS" />
        <div className="flex gap-2">
          {(["all", "high", "medium", "low"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setSeverityFilter(filter)}
              aria-pressed={severityFilter === filter}
              className={`px-3 py-1 rounded-full font-mono text-xs uppercase transition-colors ${
                severityFilter === filter
                  ? "bg-text text-bg"
                  : "border border-hairline text-text hover:border-text"
              }`}
            >
              {filter === "all"
                ? "All"
                : filter === "high"
                  ? "High"
                  : filter === "medium"
                    ? "Med"
                    : "Low"}
            </button>
          ))}
        </div>
      </div>

      {/* Header row - account for chevron spacing */}
      <div className="hidden md:flex items-center gap-4 px-0 py-3 mb-2 border-b border-hairline">
        <div className="flex-shrink-0 w-6"></div>
        <div
          className={`flex-1 grid ${GRID_COLS} gap-4 font-mono text-10px text-text-dim uppercase`}
        >
          <div className="whitespace-nowrap">SEVERITY</div>
          <div className="whitespace-nowrap">RULE</div>
          <div className="whitespace-nowrap">IPS</div>
          <div className="whitespace-nowrap">OBSERVED / LIMIT</div>
        </div>
      </div>

      {/* Findings list */}
      <div className="flex flex-col divide-y divide-hairline">
        {filtered.map((finding) => {
          const isExpanded = expandedId === finding.id;
          const ipsDisplay =
            finding.ips.length > 2
              ? `${finding.ips.slice(0, 2).join(", ")} +${finding.ips.length - 2}`
              : finding.ips.join(", ");

          const whenText = `${formatRange(finding.timeRange[0], finding.timeRange[1])} · ${formatDate(finding.timeRange[0])}`;
          const narrativeQuoted = convertQuotes(finding.narrative);

          return (
            <div key={finding.id}>
              {/* Row header */}
              <button
                onClick={() => toggleExpanded(finding.id)}
                aria-expanded={isExpanded}
                className="w-full flex items-center gap-4 py-4 px-0 hover:bg-glass/30 transition-colors text-left"
              >
                <div className="flex-shrink-0 w-6 flex justify-center">
                  <ChevronDown
                    size={20}
                    style={{
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                      transition:
                        "transform 300ms cubic-bezier(0.2, 0.7, 0.1, 1)",
                    }}
                  />
                </div>

                {/* Grid row content */}
                <div
                  className={`flex-1 grid ${GRID_COLS} gap-4 items-center min-w-0`}
                >
                  {/* Severity badge + label */}
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={finding.severity} size={20} />
                    <span className="font-mono text-sm text-text-dim uppercase">
                      {finding.severity === "high"
                        ? "HIGH"
                        : finding.severity === "medium"
                          ? "MED"
                          : "LOW"}
                    </span>
                  </div>

                  {/* Rule name */}
                  <div className="font-mono text-sm text-text truncate">
                    {RULE_LABELS[finding.rule]}
                  </div>

                  {/* IPs */}
                  <div className="font-mono text-sm text-text-dim truncate">
                    {ipsDisplay}
                  </div>

                  {/* Observed / Threshold */}
                  <div className="font-mono text-sm text-text-dim">
                    {finding.observed} / {finding.threshold}
                  </div>
                </div>
              </button>

              {/* Expanded panel */}
              {isExpanded && (
                <div className="pl-10 pb-6 pt-2 space-y-6 border-t border-hairline/50 mt-2">
                  {/* Row 1: WHAT / WHICH IPS / WHEN */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <div className="font-mono text-xs text-text-dim uppercase mb-2">
                        WHAT
                      </div>
                      <p className="text-sm text-text leading-relaxed">
                        {finding.reason}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono text-xs text-text-dim uppercase mb-2">
                        WHICH IPS
                      </div>
                      <div className="font-mono text-xs text-text space-y-1">
                        {finding.ips.map((ip) => (
                          <div key={ip}>{ip}</div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-mono text-xs text-text-dim uppercase mb-2">
                        WHEN
                      </div>
                      <div className="font-mono text-xs text-text">
                        {whenText}
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Evidence table (full width) */}
                  <div>
                    <div className="font-mono text-xs text-text-dim uppercase mb-3">
                      EVIDENCE
                    </div>
                    <table className="w-full font-mono text-xs">
                      <thead>
                        <tr className="border-b border-hairline">
                          <th className="text-left pb-2 text-text-dim">TIME</th>
                          <th className="text-left pb-2 text-text-dim">
                            SOURCE
                          </th>
                          <th className="text-left pb-2 text-text-dim">
                            DESTINATION
                          </th>
                          <th className="text-left pb-2 text-text-dim">PORT</th>
                          <th className="text-left pb-2 text-text-dim">
                            STATUS
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {finding.evidence.slice(0, 5).map((row, idx) => (
                          <tr key={idx} className="border-b border-hairline">
                            <td className="py-2 text-text">
                              {formatClockSeconds(row.time)}
                            </td>
                            <td className="py-2 text-text">{row.src}</td>
                            <td className="py-2 text-text">{row.dst}</td>
                            <td className="py-2 text-text">{row.port}</td>
                            <td className="py-2 text-text-dim">{row.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="mt-2 font-mono text-xs text-text-dim">
                      {finding.evidenceTotal} rows in total
                    </div>
                  </div>

                  {/* Row 3: Narrative */}
                  <div>
                    <div className="font-mono text-xs text-text-dim uppercase mb-2">
                      GENERATED FROM THE EVIDENCE*
                    </div>
                    <p className="font-display italic text-lg leading-[1.45] text-text">
                      "{narrativeQuoted}"
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
