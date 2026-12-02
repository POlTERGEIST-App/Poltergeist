import { describe, it, expect } from "vitest";
import { computeLayout } from "./layout";
import type { GraphNode, GraphEdge } from "@/contract";

describe("computeLayout", () => {
  it("should return identical output for the same input (deterministic)", () => {
    const nodes: GraphNode[] = [
      { id: "10.0.0.5", flagged: true, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "192.168.1.1", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "192.168.1.100", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
    ];
    const edges: GraphEdge[] = [
      {
        id: "e1",
        source: "10.0.0.5",
        target: "192.168.1.1",
        count: 1,
        flagged: true,
        firstSeen: "2026-01-01T00:00:00Z",
      },
    ];

    const result1 = computeLayout(nodes, edges);
    const result2 = computeLayout(nodes, edges);

    expect(result1).toEqual(result2);
  });

  it("should place a single flagged node at (0, 0)", () => {
    const nodes: GraphNode[] = [
      { id: "10.0.0.5", flagged: true, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "192.168.1.1", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
    ];
    const edges: GraphEdge[] = [];

    const result = computeLayout(nodes, edges);

    expect(result["10.0.0.5"]).toEqual({ x: 0, y: 0 });
  });

  it("should have all nodes not closer than ~40px", () => {
    const nodes: GraphNode[] = [
      { id: "10.0.0.5", flagged: true, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "192.168.1.1", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "192.168.1.100", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "10.0.0.9", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
    ];
    const edges: GraphEdge[] = [
      {
        id: "e1",
        source: "10.0.0.5",
        target: "192.168.1.1",
        count: 1,
        flagged: true,
        firstSeen: "2026-01-01T00:00:00Z",
      },
    ];

    const result = computeLayout(nodes, edges);
    const positions = Object.values(result);

    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        expect(dist).toBeGreaterThanOrEqual(35); // Allow slight tolerance
      }
    }
  });

  it("should have varying y values (not all equal)", () => {
    const nodes: GraphNode[] = [
      { id: "10.0.0.5", flagged: true, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "192.168.1.1", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "192.168.1.100", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
      { id: "10.0.0.9", flagged: false, firstSeen: "2026-01-01T00:00:00Z" },
    ];
    const edges: GraphEdge[] = [
      {
        id: "e1",
        source: "10.0.0.5",
        target: "192.168.1.1",
        count: 1,
        flagged: true,
        firstSeen: "2026-01-01T00:00:00Z",
      },
      {
        id: "e2",
        source: "10.0.0.5",
        target: "192.168.1.100",
        count: 1,
        flagged: true,
        firstSeen: "2026-01-01T00:00:00Z",
      },
    ];

    const result = computeLayout(nodes, edges);
    const yValues = Object.values(result).map((p) => p.y);
    const uniqueYValues = new Set(yValues);

    expect(uniqueYValues.size).toBeGreaterThan(1); // Not all y values are the same
  });
});
