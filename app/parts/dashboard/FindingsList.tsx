import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Finding, Severity } from "@/contract";
import { SeverityBadge } from "@/parts/shared/SeverityBadge";
import { LabelMono } from "@/parts/shared/LabelMono";
import { RULE_LABELS } from "./ruleLabels";
import { ChevronDown } from "lucide-react";

interface FindingsListProps {
  findings: Finding[];
  selectedFindingId: string | null;
  onSelectFinding: (id: string) => void;
}

type SeverityFilter = "all" | "high" | "medium" | "low";

export function FindingsList({
  findings,
  selectedFindingId,
  onSelectFinding,
}: FindingsListProps) {
  const navigate = useNavigate();
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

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
              {filter === "all" ? "All" : filter === "high" ? "High" : filter === "medium" ? "Med" : "Low"}
            </button>
          ))}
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

          return (
            <div key={finding.id} className="py-4">
              {/* Row header */}
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => toggleExpanded(finding.id)}
                  aria-expanded={isExpanded}
                  className="flex-shrink-0 p-1 rounded hover:bg-glass transition-colors"
                >
                  <ChevronDown
                    size={20}
                    style={{
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 300ms cubic-bezier(0.2, 0.7, 0.1, 1)",
                    }}
                  />
                </button>

                {/* Grid row content */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4 items-center md:min-w-0">
                  {/* Severity badge */}
                  <div className="md:col-span-1">
                    <SeverityBadge severity={finding.severity} />
                  </div>

                  {/* Rule name */}
                  <div className="md:col-span-1">
                    <div className="font-display italic text-lg md:text-xl text-text">
                      {RULE_LABELS[finding.rule]}
                    </div>
                  </div>

                  {/* IPs */}
                  <div className="md:col-span-1">
                    <div className="font-mono text-sm text-text-dim break-words">
                      {ipsDisplay}
                    </div>
                  </div>

                  {/* Observed / Threshold */}
                  <div className="md:col-span-1">
                    <div className="font-mono text-sm text-text-dim">
                      {finding.observed} / {finding.threshold}
                    </div>
                  </div>

                  {/* Open button */}
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      onClick={() => handleOpen(finding.id)}
                      className="px-3 py-1 rounded-full border border-accent text-accent hover:bg-accent hover:text-bg font-mono text-xs uppercase transition-colors"
                    >
                      Open →
                    </button>
                  </div>
                </div>
              </div>

              {/* Expanded panel */}
              {isExpanded && (
                <div
                  className="pl-14 mt-4 overflow-hidden transition-all duration-300"
                  style={{ maxHeight: isExpanded ? "1000px" : "0px" }}
                >
                  {/* 4-column grid */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    {/* WHAT */}
                    <div>
                      <div className="font-mono text-xs text-text-dim uppercase mb-2">
                        WHAT
                      </div>
                      <p className="text-sm text-text">{finding.reason}</p>
                    </div>

                    {/* WHICH IPS */}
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

                    {/* WHEN */}
                    <div>
                      <div className="font-mono text-xs text-text-dim uppercase mb-2">
                        WHEN
                      </div>
                      <div className="font-mono text-xs text-text">
                        <div>{finding.timeRange[0]}</div>
                        <div>to</div>
                        <div>{finding.timeRange[1]}</div>
                      </div>
                    </div>

                    {/* EVIDENCE */}
                    <div>
                      <div className="font-mono text-xs text-text-dim uppercase mb-2">
                        EVIDENCE
                      </div>
                      <table className="font-mono text-xs text-text w-full">
                        <thead>
                          <tr className="border-b border-hairline">
                            <th className="text-left pb-1">Time</th>
                            <th className="text-left pb-1">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {finding.evidence.slice(0, 3).map((row, idx) => (
                            <tr key={idx} className="border-b border-hairline">
                              <td className="py-1">{row.time.split("T")[1]}</td>
                              <td className="py-1">{row.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="text-xs text-text-dim mt-2">
                        {finding.evidenceTotal} rows in total
                      </div>
                    </div>
                  </div>

                  {/* Narrative */}
                  <div className="border-t border-hairline pt-4">
                    <div className="font-mono text-xs text-text-dim uppercase mb-2">
                      GENERATED FROM THE EVIDENCE*
                    </div>
                    <p
                      className="font-display italic text-sm md:text-base text-text leading-relaxed"
                      style={{ quotes: '"\\201C" "\\201D"' }}
                    >
                      "{finding.narrative}"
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
