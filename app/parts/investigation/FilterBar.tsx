import { useState } from "react";
import { Finding } from "@/contract";
import { RULE_LABELS } from "@/parts/dashboard/ruleLabels";
import { LabelMono } from "@/parts/shared/LabelMono";

interface FilterBarProps {
  scenario: string;
  findings: Finding[];
  activeSeverityFilter: "all" | "high" | "medium" | "low";
  onSeverityFilterChange: (filter: "all" | "high" | "medium" | "low") => void;
  ruleFilter: string;
  onRuleFilterChange: (rule: string) => void;
  showAll: boolean;
  onShowAllChange: (showAll: boolean) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function FilterBar({
  scenario,
  findings,
  activeSeverityFilter,
  onSeverityFilterChange,
  ruleFilter,
  onRuleFilterChange,
  showAll,
  onShowAllChange,
  activeTab,
  onTabChange,
}: FilterBarProps) {
  // Extract unique rules present in findings
  const uniqueRules = Array.from(
    new Set(findings.map((f) => f.rule).filter(Boolean)),
  ).sort();

  return (
    <div className="border-b border-hairline px-6 py-3 flex items-center gap-6 h-12 overflow-x-auto">
      {/* Left: Label */}
      <div className="flex-shrink-0 font-mono text-xs text-text-dim uppercase">
        INVESTIGATION · {scenario.toUpperCase().replace(/_/g, " ")}
      </div>

      {/* Centre: Severity filter */}
      <div className="flex gap-2 flex-shrink-0">
        {(["all", "high", "medium", "low"] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => onSeverityFilterChange(filter)}
            aria-pressed={activeSeverityFilter === filter}
            className={`px-3 py-1 rounded-full font-mono text-xs uppercase transition-colors ${
              activeSeverityFilter === filter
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

      {/* Rule filter */}
      <select
        value={ruleFilter}
        onChange={(e) => onRuleFilterChange(e.target.value)}
        className="px-3 py-1 rounded border border-hairline bg-bg text-text font-mono text-xs uppercase"
      >
        <option value="all">All Rules</option>
        {uniqueRules.map((rule) => (
          <option key={rule} value={rule}>
            {RULE_LABELS[rule as keyof typeof RULE_LABELS] || rule}
          </option>
        ))}
      </select>

      {/* Flagged + neighbours / Everything toggle */}
      <button
        role="switch"
        aria-checked={showAll}
        onClick={() => onShowAllChange(!showAll)}
        className={`px-3 py-1 rounded-full font-mono text-xs uppercase transition-colors flex-shrink-0 ${
          showAll
            ? "bg-text text-bg"
            : "border border-hairline text-text hover:border-text"
        }`}
      >
        {showAll ? "Everything" : "Flagged + Neighbours"}
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right: Graph | List tabs */}
      <div className="flex gap-4 flex-shrink-0 font-mono text-xs">
        {["graph", "list"].map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            aria-selected={activeTab === tab}
            role="tab"
            className={`transition-colors ${
              activeTab === tab
                ? "text-text border-b border-accent"
                : "text-text-dim hover:text-text"
            }`}
          >
            {tab === "graph" ? "Graph" : "List"}
          </button>
        ))}
      </div>
    </div>
  );
}
