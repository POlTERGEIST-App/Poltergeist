/**
 * Visibility logic for graph nodes and edges based on filters and replay state.
 * Default: flagged nodes + direct neighbours
 * With "Everything" toggle: show all nodes
 * With replayTime: hide nodes/edges whose firstSeen is after replayTime
 */

export interface Node {
  id: string;
  ip: string;
  severity?: "high" | "medium" | "low";
  rule?: string;
  firstSeen?: number; // epoch ms
  isFlagged?: boolean;
}

export interface Edge {
  source: string;
  target: string;
  count?: number;
  firstSeen?: number; // epoch ms
}

export interface VisibilityFilters {
  replayTime: number | null; // epoch ms, null = no replay
  showAll: boolean; // "Everything" toggle
  flaggedIds: string[];
  neighbourIds: string[];
  severityFilter?: "all" | "high" | "medium" | "low";
  ruleFilter?: string; // rule name or empty string for all
}

/**
 * Determine if a node should be visible.
 * Flagged nodes are ALWAYS visible in default mode (never filtered out).
 */
export function isNodeVisible(node: Node, filters: VisibilityFilters): boolean {
  const {
    replayTime,
    showAll,
    flaggedIds,
    neighbourIds,
    severityFilter,
    ruleFilter,
  } = filters;

  // Check replay time (hide nodes that appear after replayTime)
  if (replayTime !== null && node.firstSeen && node.firstSeen > replayTime) {
    return false;
  }

  // Flagged nodes are ALWAYS visible in default mode
  if (flaggedIds.includes(node.id)) {
    return true;
  }

  // Check severity filter (only for non-flagged)
  if (severityFilter && severityFilter !== "all" && node.severity) {
    if (node.severity !== severityFilter) {
      return false;
    }
  }

  // Check rule filter (only for non-flagged)
  if (ruleFilter && ruleFilter !== "" && node.rule) {
    if (node.rule !== ruleFilter) {
      return false;
    }
  }

  // If showAll, show all nodes that pass filters above
  if (showAll) {
    return true;
  }

  // Otherwise, show only flagged nodes and their direct neighbours
  return neighbourIds.includes(node.id);
}

/**
 * Determine if an edge should be visible.
 * An edge is visible if both its nodes are visible.
 */
export function isEdgeVisible(
  edge: Edge,
  nodeVisibility: Map<string, boolean>,
  filters: VisibilityFilters,
): boolean {
  // Check replay time
  if (
    filters.replayTime !== null &&
    edge.firstSeen &&
    edge.firstSeen > filters.replayTime
  ) {
    return false;
  }

  // Both nodes must be visible
  return (
    (nodeVisibility.get(edge.source) || false) &&
    (nodeVisibility.get(edge.target) || false)
  );
}

/**
 * Compute visibility for all nodes at once.
 */
export function computeNodeVisibility(
  nodes: Node[],
  filters: VisibilityFilters,
): Map<string, boolean> {
  const visibility = new Map<string, boolean>();
  nodes.forEach((node) => {
    visibility.set(node.id, isNodeVisible(node, filters));
  });
  return visibility;
}

/**
 * Compute visibility for all edges at once.
 */
export function computeEdgeVisibility(
  edges: Edge[],
  nodeVisibility: Map<string, boolean>,
  filters: VisibilityFilters,
): Map<string, boolean> {
  const visibility = new Map<string, boolean>();
  edges.forEach((edge, idx) => {
    const key = `${edge.source}-${edge.target}-${idx}`;
    visibility.set(key, isEdgeVisible(edge, nodeVisibility, filters));
  });
  return visibility;
}
