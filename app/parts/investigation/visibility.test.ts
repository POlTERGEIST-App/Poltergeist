import { describe, it, expect } from "vitest";
import { isNodeVisible, computeNodeVisibility } from "./visibility";
import type { Node, VisibilityFilters } from "./visibility";

describe("visibility logic", () => {
  it("should always show flagged nodes even with severity filter", () => {
    const node: Node = {
      id: "10.0.0.5",
      ip: "10.0.0.5",
      severity: "medium",
      isFlagged: true,
    };

    const filters: VisibilityFilters = {
      replayTime: null,
      showAll: false,
      flaggedIds: ["10.0.0.5"],
      neighbourIds: [],
      severityFilter: "high", // Different from node's severity
      ruleFilter: "port_scan",
    };

    const result = isNodeVisible(node, filters);
    expect(result).toBe(true); // Flagged nodes are always visible
  });

  it("should hide non-flagged nodes when showAll is false and not in neighbours", () => {
    const node: Node = {
      id: "192.168.1.100",
      ip: "192.168.1.100",
      severity: "low",
      isFlagged: false,
    };

    const filters: VisibilityFilters = {
      replayTime: null,
      showAll: false,
      flaggedIds: ["10.0.0.5"],
      neighbourIds: [],
      severityFilter: "all",
      ruleFilter: "all",
    };

    const result = isNodeVisible(node, filters);
    expect(result).toBe(false);
  });

  it("should show neighbour nodes when showAll is false", () => {
    const node: Node = {
      id: "192.168.1.1",
      ip: "192.168.1.1",
      severity: "low",
      isFlagged: false,
    };

    const filters: VisibilityFilters = {
      replayTime: null,
      showAll: false,
      flaggedIds: ["10.0.0.5"],
      neighbourIds: ["192.168.1.1"],
      severityFilter: "all",
      ruleFilter: "all",
    };

    const result = isNodeVisible(node, filters);
    expect(result).toBe(true);
  });

  it("should respect replay time filter", () => {
    const node: Node = {
      id: "192.168.1.1",
      ip: "192.168.1.1",
      isFlagged: false,
      firstSeen: 1000000,
    };

    const filters: VisibilityFilters = {
      replayTime: 500000, // Before node's firstSeen
      showAll: true,
      flaggedIds: [],
      neighbourIds: [],
      severityFilter: "all",
      ruleFilter: "all",
    };

    const result = isNodeVisible(node, filters);
    expect(result).toBe(false);
  });

  it("should compute visibility for all nodes and preserve flagged status", () => {
    const nodes: Node[] = [
      {
        id: "10.0.0.5",
        ip: "10.0.0.5",
        severity: "high",
        isFlagged: true,
      },
      {
        id: "192.168.1.1",
        ip: "192.168.1.1",
        severity: "low",
        isFlagged: false,
      },
      {
        id: "192.168.1.100",
        ip: "192.168.1.100",
        severity: "low",
        isFlagged: false,
      },
    ];

    const filters: VisibilityFilters = {
      replayTime: null,
      showAll: false,
      flaggedIds: ["10.0.0.5"],
      neighbourIds: ["192.168.1.1"],
      severityFilter: "all",
      ruleFilter: "all",
    };

    const visibility = computeNodeVisibility(nodes, filters);

    expect(visibility.get("10.0.0.5")).toBe(true); // Flagged
    expect(visibility.get("192.168.1.1")).toBe(true); // Neighbour
    expect(visibility.get("192.168.1.100")).toBe(false); // Not flagged/neighbour
  });
});
