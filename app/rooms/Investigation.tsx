import { useState, useEffect, useContext } from "react";
import { useAnalysis } from "@/hooks/useAnalysis";
import { AnalysisContext } from "@/session/AnalysisProvider";
import { EmptyState } from "@/parts/shared/EmptyState";
import { FilterBar } from "@/parts/investigation/FilterBar";
import { GhostGraph } from "@/parts/investigation/GhostGraph";
import { ReplayBar } from "@/parts/investigation/ReplayBar";
import { DetailsPanelFull } from "@/parts/investigation/DetailsPanelFull";
import { FindingsListTab } from "@/parts/investigation/FindingsListTab";

export function Investigation() {
  const { status, result, selectedFindingId, selectFinding } = useAnalysis();
  const ctx = useContext(AnalysisContext);
  const [activeTab, setActiveTab] = useState("graph");
  const [severityFilter, setSeverityFilter] = useState<
    "all" | "high" | "medium" | "low"
  >("all");
  const [ruleFilter, setRuleFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);

  // Lock page scrolling on this route
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  // Stop replay on unmount or when result changes
  useEffect(() => {
    return () => {
      if (ctx) {
        ctx.stopReplay();
      }
    };
  }, [ctx, result?.scenario]);

  if (status !== "ready" || !result) {
    return <EmptyState />;
  }

  const selectedFinding =
    result.findings.find((f) => f.id === selectedFindingId) || null;

  return (
    <div
      className="relative"
      style={{
        height: "calc(100svh - var(--topbar-h))",
        display: "grid",
        gridTemplateRows: "48px minmax(0, 1fr) 56px",
        overflow: "hidden",
      }}
    >
      {/* Filter Bar (48px) */}
      <FilterBar
        scenario={result.scenario}
        findings={result.findings}
        activeSeverityFilter={severityFilter}
        onSeverityFilterChange={setSeverityFilter}
        ruleFilter={ruleFilter}
        onRuleFilterChange={setRuleFilter}
        showAll={showAll}
        onShowAllChange={setShowAll}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main content: Row 2 (flex 1) with graph/list on left, details panel on right */}
      <div
        className="flex overflow-hidden"
        style={{
          minHeight: 0,
          display: "flex",
          height: "100%",
          pointerEvents: "auto",
        }}
      >
        {/* Left panel: Graph or List (must have height constraint for React Flow) */}
        <div
          className="flex-1 min-w-0 border-r border-hairline relative"
          style={{
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            position: "relative",
            pointerEvents: "auto",
          }}
        >
          {activeTab === "graph" ? (
            <div style={{ position: "absolute", inset: 0 }}>
              <GhostGraph
                findings={result.findings}
                graphNodes={result.graph.nodes}
                graphEdges={result.graph.edges}
                selectedFindingId={selectedFindingId}
                onSelectFinding={selectFinding}
                severityFilter={severityFilter}
                ruleFilter={ruleFilter}
                showAll={showAll}
              />
            </div>
          ) : (
            <FindingsListTab
              findings={result.findings}
              graphNodes={result.graph.nodes}
              selectedFindingId={selectedFindingId}
              onSelectFinding={selectFinding}
              severityFilter={severityFilter}
              ruleFilter={ruleFilter}
              showAll={showAll}
            />
          )}
        </div>

        {/* Right panel: Details (400px fixed width) */}
        <div
          className="w-96 flex-shrink-0"
          style={{ overflowY: "auto", minHeight: 0, pointerEvents: "auto" }}
          onWheel={(e) => {
            // Allow native scrolling in the details panel
            e.stopPropagation();
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.pointerEvents = "auto";
          }}
        >
          <DetailsPanelFull
            finding={selectedFinding}
            allFindings={result.findings}
            onSelectFinding={selectFinding}
          />
        </div>
      </div>

      {/* Replay Bar (56px, pinned to bottom) */}
      <ReplayBar />
    </div>
  );
}
