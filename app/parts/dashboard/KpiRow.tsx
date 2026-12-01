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
    <div className="grid grid-cols-1 md:grid-cols-4 gap-0">
      {/* EVENTS */}
      <div className="flex flex-col items-center justify-center border-r border-hairline py-10 px-6">
        <div
          className="font-display font-tabular-nums text-center"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {animatedEvents.toLocaleString()}
        </div>
        <div className="label-mono mt-2">EVENTS</div>
      </div>

      {/* FLAGGED EVENTS */}
      <div className="flex flex-col items-center justify-center border-r border-hairline py-10 px-6 md:border-r-hairline">
        <div
          className="font-display text-center"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {animatedFlaggedEvents.toLocaleString()}
        </div>
        <div className="label-mono mt-2">FLAGGED EVENTS*</div>
      </div>

      {/* HIGH SEVERITY */}
      <div className="flex flex-col items-center justify-center border-r border-hairline py-10 px-6">
        <div
          className="font-display text-center"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {animatedHighSeverity.toLocaleString()}
        </div>
        <div className="label-mono mt-2">HIGH SEVERITY*</div>
      </div>

      {/* IPS INVOLVED */}
      <div className="flex flex-col items-center justify-center py-10 px-6">
        <div
          className="font-display text-center"
          style={{
            fontSize: "clamp(48px, 6vw, 72px)",
            color: "var(--text)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {animatedUniqueIps.toLocaleString()}
        </div>
        <div className="label-mono mt-2">IPS INVOLVED*</div>
      </div>
    </div>
  );
}
