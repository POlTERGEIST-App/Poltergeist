import type { GraphEdge, GraphNode } from "@/contract";

export interface Pos {
  x: number;
  y: number;
}

const byId = (a: GraphNode, b: GraphNode) => a.id.localeCompare(b.id);

function ring(
  list: GraphNode[],
  radius: number,
  startAngle: number,
  out: Record<string, Pos>,
) {
  const n = list.length;

  list.forEach((node, i) => {
    const angle = startAngle + (i / Math.max(n, 1)) * Math.PI * 2;
    out[node.id] = {
      x: Math.round(Math.cos(angle) * radius),
      y: Math.round(Math.sin(angle) * radius),
    };
  });
}

/** Deterministic: same input => same positions. Flow coordinates, centre = (0,0). */
export function computeLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
): Record<string, Pos> {
  const out: Record<string, Pos> = {};

  const flagged = nodes.filter((n) => n.flagged).sort(byId);

  const flaggedIds = new Set(flagged.map((n) => n.id));

  const neighbourIds = new Set<string>();

  for (const e of edges) {
    if (flaggedIds.has(e.source) && !flaggedIds.has(e.target))
      neighbourIds.add(e.target);

    if (flaggedIds.has(e.target) && !flaggedIds.has(e.source))
      neighbourIds.add(e.source);
  }

  const neighbours = nodes.filter((n) => neighbourIds.has(n.id)).sort(byId);

  const others = nodes
    .filter((n) => !flaggedIds.has(n.id) && !neighbourIds.has(n.id))
    .sort(byId);

  if (flagged.length === 1) out[flagged[0].id] = { x: 0, y: 0 };
  else ring(flagged, 90, -Math.PI / 2, out); // several flagged nodes share a small centre ring

  if (flagged.length === 0)
    ring([...neighbours, ...others], 220, -Math.PI / 2, out); // no flagged: one ring
  else {
    ring(neighbours, 190, -Math.PI / 2 + 0.3, out); // direct neighbours around the flagged node(s)
    ring(others, 330, -Math.PI / 2 + 0.6, out); // everything else on the outer ring
  }

  return out;
}
