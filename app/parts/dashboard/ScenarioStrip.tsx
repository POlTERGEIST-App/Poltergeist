import { useNavigate } from "react-router-dom";
import { useAnalysis } from "@/hooks/useAnalysis";
import { formatRange } from "@/format";
import { ArrowRight } from "lucide-react";

interface ScenarioStripProps {
  scenario: string;
  fileName?: string;
  totalEvents: number;
  startTime: string;
  endTime: string;
}

export function ScenarioStrip({
  scenario,
  fileName,
  totalEvents,
  startTime,
  endTime,
}: ScenarioStripProps) {
  const navigate = useNavigate();
  const { selectFinding, findingsBySeverity } = useAnalysis();

  const handleInvestigate = () => {
    // Select highest-severity finding if none selected
    if (findingsBySeverity.length > 0) {
      selectFinding(findingsBySeverity[0].id);
    }
    navigate("/investigate");
  };

  // Format time range in UTC
  const timeRange = formatRange(startTime, endTime);

  // Display name
  const displayName = fileName || scenario.toUpperCase().replace(/_/g, " ");

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 border-b border-hairline flex items-center justify-between gap-6">
      <div className="flex-1 min-w-0">
        <div className="font-mono text-xs text-text-dim uppercase">
          SCENARIO
        </div>
        <div className="mt-2 font-display text-lg md:text-xl text-text">
          {displayName}*
        </div>
        <div className="mt-1 font-mono text-xs text-text-dim">
          {totalEvents.toLocaleString()} events · {timeRange}
        </div>
        <div className="mt-2 font-mono text-xs text-text-dim">
          All times UTC
        </div>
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
