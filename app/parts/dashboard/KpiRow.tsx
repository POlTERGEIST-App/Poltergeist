import { useCountUp } from "@/hooks/useCountUp";

interface KpiRowProps {
  events: number;
  flaggedEvents: number;
  highSeverity: number;
  uniqueIps: number;
  isStellar?: boolean;
}

export function KpiRow({
  events,
  flaggedEvents,
  highSeverity,
  uniqueIps,
  isStellar = false,
}: KpiRowProps) {
  const animatedEvents       = useCountUp(events);
  const animatedFlaggedEvents = useCountUp(flaggedEvents);
  const animatedHighSeverity = useCountUp(highSeverity);
  const animatedUniqueIps    = useCountUp(uniqueIps);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-y-0 md:divide-x divide-hairline border-b md:border-b-0 border-hairline">
      {[
        { value: animatedEvents,         label: "EVENTS" },
        { value: animatedFlaggedEvents,  label: "FLAGGED EVENTS*" },
        { value: animatedHighSeverity,   label: "HIGH SEVERITY*" },
        { value: animatedUniqueIps,      label: isStellar ? "ACCOUNTS INVOLVED*" : "IPS INVOLVED*" },
      ].map((kpi, i) => (
        <div
          key={kpi.label}
          className="flex flex-col items-start justify-center py-8 px-6 animate-fade-up border-b border-hairline md:border-b-0 border-r border-hairline last:border-r-0 md:last:border-r-0"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div
            className="font-display"
            style={{ fontSize: "clamp(36px, 5vw, 72px)", color: "var(--text)", fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}
          >
            {kpi.value.toLocaleString()}
          </div>
          <div className="font-mono text-xs text-text-dim uppercase tracking-widest mt-3">
            {kpi.label}
          </div>
        </div>
      ))}
    </div>
  );
}

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-y-0 md:divide-x divide-hairline border-b md:border-b-0 border-hairline">
      {[
        { value: animatedEvents,         label: "EVENTS" },
        { value: animatedFlaggedEvents,  label: "FLAGGED EVENTS*" },
        { value: animatedHighSeverity,   label: "HIGH SEVERITY*" },
        { value: animatedUniqueIps,      label: "IPS INVOLVED*" },
      ].map((kpi, i) => (
        <div
          key={kpi.label}
          className="flex flex-col items-start justify-center py-8 px-6 animate-fade-up border-b border-hairline md:border-b-0 border-r border-hairline last:border-r-0 md:last:border-r-0"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div
            className="font-display"
            style={{
              fontSize: "clamp(36px, 5vw, 72px)",
              color: "var(--text)",
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1.1,
            }}
          >
            {kpi.value.toLocaleString()}
          </div>
          <div className="font-mono text-xs text-text-dim uppercase tracking-widest mt-3">
            {kpi.label}
          </div>
        </div>
      ))}
    </div>
  );
}
