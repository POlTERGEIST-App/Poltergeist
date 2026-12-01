import { useCountUp } from "@/hooks/useCountUp";

interface KpiRowProps {
  events: number;
  flaggedEvents: number;
  highSeverity: number;
  uniqueIps: number;
}

export function KpiRow({
  events,
  flaggedEvents,
  highSeverity,
  uniqueIps,
}: KpiRowProps) {
  const animatedEvents = useCountUp(events);
  const animatedFlaggedEvents = useCountUp(flaggedEvents);
  const animatedHighSeverity = useCountUp(highSeverity);
  const animatedUniqueIps = useCountUp(uniqueIps);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-hairline">
      {/* EVENTS - first cell flush left, no padding on first cell */}
      <div className="flex flex-col items-start justify-center py-10 px-6">
        <div
          className="font-display"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1.1,
          }}
        >
          {animatedEvents.toLocaleString()}
        </div>
        <div className="font-mono text-xs text-text-dim uppercase tracking-widest mt-3">
          EVENTS
        </div>
      </div>

      {/* FLAGGED EVENTS */}
      <div className="flex flex-col items-start justify-center py-10 px-6 md:pl-6">
        <div
          className="font-display"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1.1,
          }}
        >
          {animatedFlaggedEvents.toLocaleString()}
        </div>
        <div className="font-mono text-xs text-text-dim uppercase tracking-widest mt-3">
          FLAGGED EVENTS*
        </div>
      </div>

      {/* HIGH SEVERITY */}
      <div className="flex flex-col items-start justify-center py-10 px-6 md:pl-6">
        <div
          className="font-display"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1.1,
          }}
        >
          {animatedHighSeverity.toLocaleString()}
        </div>
        <div className="font-mono text-xs text-text-dim uppercase tracking-widest mt-3">
          HIGH SEVERITY*
        </div>
      </div>

      {/* IPS INVOLVED */}
      <div className="flex flex-col items-start justify-center py-10 px-6 md:pl-6">
        <div
          className="font-display"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1.1,
          }}
        >
          {animatedUniqueIps.toLocaleString()}
        </div>
        <div className="font-mono text-xs text-text-dim uppercase tracking-widest mt-3">
          IPS INVOLVED*
        </div>
      </div>
    </div>
  );
}
