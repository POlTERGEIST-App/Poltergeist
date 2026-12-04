import { useNavigate } from "react-router-dom";
import { useAnalysis } from "@/hooks/useAnalysis";
import { formatAddress, formatRange } from "@/format";
import { ArrowRight } from "lucide-react";
import type { AnalysisResult } from "@/contract";

interface ScenarioStripProps {
  scenario: string;
  fileName?: string;
  totalEvents: number;
  startTime: string;
  endTime: string;
  result?: AnalysisResult;
}

export function ScenarioStrip({
  scenario,
  fileName,
  totalEvents,
  startTime,
  endTime,
  result,
}: ScenarioStripProps) {
  const navigate = useNavigate();
  const { selectFinding, findingsBySeverity } = useAnalysis();

  const handleInvestigate = () => {
    if (findingsBySeverity.length > 0) selectFinding(findingsBySeverity[0].id);
    navigate("/investigate");
  };

  const timeRange = formatRange(startTime, endTime);
  const isStellar = result?.source?.kind === "stellar";
  const stellarSource = isStellar ? result?.source as { kind: "stellar"; network?: string; account?: string; scannedOperations?: number; truncated?: boolean } : null;

  const displayName = isStellar
    ? stellarSource?.account
      ? formatAddress(stellarSource.account)
      : "STELLAR ACCOUNT"
    : fileName || scenario.toUpperCase().replace(/_/g, " ");

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 border-b border-hairline flex items-center justify-between gap-6">
      <div className="flex-1 min-w-0">
        <div className="font-mono text-xs text-text-dim uppercase">
          {isStellar
            ? `STELLAR · ${(stellarSource?.network ?? "TESTNET").toUpperCase()}*`
            : "SCENARIO"}
        </div>
        <div className="mt-2 font-display text-lg md:text-xl text-text truncate" title={isStellar && stellarSource?.account ? stellarSource.account : undefined}>
          {displayName}*
        </div>
        <div className="mt-1 font-mono text-xs text-text-dim">
          {totalEvents.toLocaleString()} events · {timeRange}
        </div>
        {stellarSource?.truncated && (
          <div className="mt-1 font-mono text-xs text-text-dim uppercase tracking-wide">
            SHOWING THE MOST RECENT {stellarSource.scannedOperations} OPERATIONS*
          </div>
        )}
        <div className="mt-2 font-mono text-xs text-text-dim">All times UTC</div>
      </div>
      <button
        onClick={handleInvestigate}
        className="rounded-full bg-text px-6 py-2 font-mono text-sm font-medium text-bg transition-opacity hover:opacity-90 flex items-center gap-2 whitespace-nowrap flex-shrink-0"
      >
        Investigate <ArrowRight size={16} />
      </button>
    </div>
  );
}
