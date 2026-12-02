/**
 * Concentric radar rings as a React Flow background layer.
 * Single set of rings (no tiling) centred at (0, 0) in flow coordinates.
 * Radii: 70 / 120 / 170 / 220 flow-units, hairline, 10% opacity.
 * Pans and zooms with the graph.
 */
export function RadarRingsBackground() {
  return (
    <svg
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "1000px",
        height: "1000px",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {/* Concentric circles: 70, 120, 170, 220 */}
      <circle
        cx="500"
        cy="500"
        r="70"
        stroke="var(--hairline)"
        strokeWidth="1"
        fill="none"
        opacity="0.1"
      />
      <circle
        cx="500"
        cy="500"
        r="120"
        stroke="var(--hairline)"
        strokeWidth="1"
        fill="none"
        opacity="0.1"
      />
      <circle
        cx="500"
        cy="500"
        r="170"
        stroke="var(--hairline)"
        strokeWidth="1"
        fill="none"
        opacity="0.1"
      />
      <circle
        cx="500"
        cy="500"
        r="220"
        stroke="var(--hairline)"
        strokeWidth="1"
        fill="none"
        opacity="0.1"
      />
    </svg>
  );
}
