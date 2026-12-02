import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  useReactFlow,
  Node,
  Edge,
  NodeTypes,
  EdgeTypes,
  ReactFlowProvider,
} from "@xyflow/react";
import { useEffect, useCallback, useMemo, useContext } from "react";
import {
  Finding,
  GraphNode as ContractGraphNode,
  GraphEdge as ContractGraphEdge,
} from "@/contract";
import { AnalysisContext } from "@/session/AnalysisProvider";
import { useReplay } from "@/hooks/useReplay";
import { GhostNode } from "./GhostNode";
import { GhostEdge } from "./GhostEdge";
import { RadarRingsBackground } from "./RadarRingsBackground";
import { ControlsBar } from "./ControlsBar";
import { Legend } from "./Legend";
import { GraphAnnotation } from "./GraphAnnotation";
import { computeLayout } from "./layout";

interface GhostGraphProps {
  findings: Finding[];
  graphNodes: ContractGraphNode[];
  graphEdges: ContractGraphEdge[];
  selectedFindingId: string | null;
  onSelectFinding: (findingId: string) => void;
  severityFilter: "all" | "high" | "medium" | "low";
  ruleFilter: string;
  showAll: boolean;
}

const nodeTypes: NodeTypes = {
  ghost: GhostNode,
};

const edgeTypes: EdgeTypes = {
  ghost: GhostEdge,
};

/**
 * Inner graph component that uses React Flow hooks.
 */
function GhostGraphInner({
  findings,
  graphNodes,
  graphEdges,
  selectedFindingId,
  onSelectFinding,
  severityFilter,
  ruleFilter,
  showAll,
}: GhostGraphProps) {
  const { fitView } = useReactFlow();
  const ctx = useContext(AnalysisContext);
  const { replayTime, replay } = ctx || {};
  const { getRevealedIds } = useReplay();

  // Build node IDs → finding mapping for quick lookup
  const findingByIp = useMemo(() => {
    const map = new Map<string, Finding>();
    findings.forEach((f) => {
      f.ips.forEach((ip) => {
        map.set(ip, f);
      });
    });
    return map;
  }, [findings]);

  // Compute layout positions
  const pos = useMemo(
    () => computeLayout(graphNodes, graphEdges),
    [graphNodes, graphEdges],
  );

  // Log positions for diagnostics
  useEffect(() => {
    console.log(
      "🎯 Layout positions:",
      graphNodes.map((n) => ({
        id: n.id,
        x: pos[n.id]?.x ?? "undefined",
        y: pos[n.id]?.y ?? "undefined",
        flagged: n.flagged,
      })),
    );
    console.log(
      "🔗 Edges:",
      graphEdges.map((e) => ({
        source: e.source,
        target: e.target,
        flagged: e.flagged,
      })),
    );
  }, [graphNodes, graphEdges, pos]);

  // Compute visibility based on filters AND replay
  const visibleNodeIds = useMemo(() => {
    const visible = new Set<string>();

    // During replay: use getRevealedIds
    if (
      replayTime !== null &&
      replayTime !== undefined &&
      replay?.status !== "off"
    ) {
      const revealed = getRevealedIds(replayTime);
      return revealed.nodes;
    }

    // Normal mode: use filter logic
    graphNodes.forEach((n) => {
      const finding = findingByIp.get(n.id);

      // Flagged nodes are ALWAYS visible in default mode
      if (n.flagged) {
        visible.add(n.id);
        return;
      }

      if (!finding) {
        // Node not part of any finding; only show if showAll
        if (showAll) visible.add(n.id);
        return;
      }

      // Check severity filter
      if (severityFilter !== "all" && finding.severity !== severityFilter) {
        // Don't return - still add to visible but will be dimmed
        if (showAll) {
          visible.add(n.id);
        }
        return;
      }

      // Check rule filter
      if (ruleFilter && ruleFilter !== "all" && finding.rule !== ruleFilter) {
        if (showAll) {
          visible.add(n.id);
        }
        return;
      }

      visible.add(n.id);
    });
    return visible;
  }, [
    graphNodes,
    findings,
    findingByIp,
    severityFilter,
    ruleFilter,
    showAll,
    replayTime,
    replay?.status,
    getRevealedIds,
  ]);

  const visibleEdgeIds = useMemo(() => {
    const visible = new Set<string>();
    graphEdges.forEach((e, idx) => {
      if (visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target)) {
        visible.add(`${e.source}-${e.target}-${idx}`);
      }
    });
    return visible;
  }, [graphEdges, visibleNodeIds]);

  // Build React Flow nodes
  const rfNodes: Node[] = useMemo(() => {
    return graphNodes.map((n) => {
      const finding = findingByIp.get(n.id);
      const isSelected =
        selectedFindingId && finding && finding.id === selectedFindingId;
      const isVisible = visibleNodeIds.has(n.id);

      // Build aria-label: "IP address, severity, rule, [flagged]"
      const severityText = finding?.severity?.toUpperCase() ?? "UNKNOWN";
      const ruleText = finding?.rule ?? "NO_RULE";
      const flagText = n.flagged ? ", flagged as suspicious" : "";
      const ariaLabel = `${n.id}, ${severityText}, ${ruleText}${flagText}`;

      return {
        id: n.id,
        type: "ghost",
        position: pos[n.id] || { x: 0, y: 0 },
        data: {
          ip: n.id,
          severity: finding?.severity,
          rule: finding?.rule,
          isFlagged: n.flagged,
          isSelected,
        },
        selectable: true,
        focusable: true,
        style: {
          opacity: isVisible ? 1 : 0.2,
          pointerEvents: isVisible ? "auto" : "none",
          transition: "opacity 600ms ease-out",
        },
      };
    });
  }, [graphNodes, pos, findingByIp, selectedFindingId, visibleNodeIds]);

  // Build React Flow edges
  const rfEdges: Edge[] = useMemo(() => {
    return graphEdges.map((e, idx) => {
      const isVisible = visibleEdgeIds.has(`${e.source}-${e.target}-${idx}`);
      return {
        id: `${e.source}-${e.target}-${idx}`,
        source: e.source,
        target: e.target,
        type: "ghost",
        data: {
          count: e.count,
          isFlagged: e.flagged,
        },
        style: {
          opacity: isVisible ? 1 : 0.1,
          transition: "opacity 600ms ease-out",
        },
      };
    });
  }, [graphEdges, visibleEdgeIds]);

  const [nodes, setNodes, onNodesChange] = useNodesState(rfNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(rfEdges);

  // Update nodes/edges when computed values change
  useEffect(() => {
    setNodes(rfNodes);
  }, [rfNodes, setNodes]);

  useEffect(() => {
    setEdges(rfEdges);
  }, [rfEdges, setEdges]);

  // Handle node click: select the finding
  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      const finding = findingByIp.get(node.id);
      if (finding) {
        onSelectFinding(finding.id);
      }
    },
    [findingByIp, onSelectFinding],
  );

  // Fit view on load and when selection changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.35, duration: 500 });
    }, 100);
    return () => clearTimeout(timer);
  }, [pos, fitView]);

  useEffect(() => {
    // Re-fit when selection changes
    const timer = setTimeout(() => {
      fitView({ padding: 0.35, duration: 500 });
    }, 50);
    return () => clearTimeout(timer);
  }, [selectedFindingId, fitView]);

  // ResizeObserver to fitView when container resizes
  useEffect(() => {
    if (!fitView) return;

    const container = document.querySelector(
      ".react-flow__viewport",
    )?.parentElement;
    if (!container) return;

    let debounceTimer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        fitView({ padding: 0.35, duration: 0 });
      }, 100);
    });

    observer.observe(container);
    return () => {
      observer.disconnect();
      clearTimeout(debounceTimer);
    };
  }, [fitView]);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
      >
        <RadarRingsBackground />
        <Background
          color="transparent"
          gap={1}
          size={0}
          style={{ display: "none" }}
        />
      </ReactFlow>

      {/* Graph annotation: shown on selected node */}
      {selectedFindingId &&
        (() => {
          const finding = findings.find((f) => f.id === selectedFindingId);
          if (!finding || !finding.ips.length) return null;

          // Find the first IP node position
          const selectedIp = finding.ips[0];
          const position = pos[selectedIp];
          if (!position) return null;

          // Get the React Flow canvas transform to translate coordinates
          const viewport = document.querySelector(".react-flow__viewport");
          if (!viewport) return null;

          return (
            <svg
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
              }}
              data-testid="graph-annotation-svg"
            >
              <GraphAnnotation
                x={position.x}
                y={position.y}
                ip={selectedIp}
                rule={finding.rule}
                observed={finding.observed}
                threshold={finding.threshold}
              />
            </svg>
          );
        })()}

      <ControlsBar />
      <Legend />
    </div>
  );
}

/**
 * Real graph using @xyflow/react with custom GhostNode and GhostEdge.
 * Layout from layout.ts (3-ring deterministic).
 * Fits view on load and when selection changes.
 */
export function GhostGraph(props: GhostGraphProps) {
  return (
    <ReactFlowProvider>
      <GhostGraphInner {...props} />
    </ReactFlowProvider>
  );
}
