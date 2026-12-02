/**
 * Graph legend: normal and flagged node indicators.
 * Top-left, one line, mono 10px, inline SVG dots.
 */
export function Legend() {
  return (
    <div
      className="absolute flex gap-6 items-center font-mono text-xs text-text-dim"
      style={{
        top: "12px",
        left: "12px",
        fontSize: "10px",
        letterSpacing: "0.08em",
      }}
    >
      {/* Normal */}
      <div className="flex gap-2 items-center">
        <svg width="10" height="10" viewBox="0 0 10 10">
          <circle cx="5" cy="5" r="4" fill="var(--text-dim)" />
        </svg>
        <span>NORMAL</span>
      </div>

      {/* Flagged */}
      <div className="flex gap-2 items-center">
        <svg width="10" height="10" viewBox="0 0 10 10">
          <circle cx="5" cy="5" r="4" fill="var(--accent)" />
        </svg>
        <span>FLAGGED</span>
      </div>
    </div>
  );
}
