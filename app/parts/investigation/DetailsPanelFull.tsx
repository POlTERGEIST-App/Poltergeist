import { useState, useEffect, useRef } from "react";
import { Finding } from "@/contract";
import { SeverityBadge } from "@/parts/shared/SeverityBadge";
import { NodeLabel } from "@/parts/shared/NodeLabel";
import { RULE_LABELS } from "@/parts/dashboard/ruleLabels";
import { formatClock, formatClockSeconds } from "@/format";
import { ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DetailsPanelFullProps {
  finding: Finding | null;
  allFindings: Finding[];
  onSelectFinding: (id: string) => void;
  isStellar?: boolean;
  stellarNetwork?: "testnet" | "mainnet";
}

/**
 * Complete details panel with:
 * - Finding switcher
 * - Title + badge
 * - Data grid (IP, Observed, Threshold, Window)
 * - Narrative (typewriter)
 * - Evidence table
 * - Sparkline placeholder
 * - Buttons
 */
export function DetailsPanelFull({
  finding,
  allFindings,
  onSelectFinding,
  isStellar = false,
  stellarNetwork = "testnet",
}: DetailsPanelFullProps) {
  const navigate = useNavigate();
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const textRef = useRef<string>("");
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Typewriter effect for narrative
  useEffect(() => {
    if (!finding || !finding.narrative || prefersReducedMotion) {
      setDisplayedText(finding?.narrative || "");
      setIsTyping(false);
      return;
    }

    textRef.current = finding.narrative;
    setDisplayedText("");
    setIsTyping(true);

    let charIndex = 0;
    const timer = setInterval(() => {
      if (charIndex < textRef.current.length) {
        setDisplayedText(textRef.current.substring(0, charIndex + 1));
        charIndex++;
      } else {
        setIsTyping(false);
        clearInterval(timer);
      }
    }, 18);

    return () => clearInterval(timer);
  }, [finding, prefersReducedMotion]);

  if (!finding) {
    return (
      <div className="border-l border-hairline px-6 py-6 h-full flex flex-col items-center justify-center">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          className="mb-4"
          opacity="0.3"
        >
          <circle
            cx="24"
            cy="24"
            r="22"
            stroke="var(--hairline)"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M24 12 L28 20 L36 20 L30 25 L33 33 L24 28 L15 33 L18 25 L12 20 L20 20 Z"
            stroke="var(--hairline)"
            strokeWidth="1"
            fill="none"
          />
        </svg>
        <p className="font-mono text-xs text-text-dim text-center">
          All quiet. No suspicious patterns found.
        </p>
      </div>
    );
  }

  const startTime = new Date(finding.timeRange[0]);
  const endTime = new Date(finding.timeRange[1]);
  const windowText = `${formatClock(finding.timeRange[0])} – ${formatClock(finding.timeRange[1])} UTC`;

  return (
    <div className="border-l border-hairline h-full overflow-y-auto">
      {/* Finding Switcher */}
      <div className="flex-shrink-0 max-h-42 overflow-y-auto border-b border-hairline">
        {allFindings.map((f) => (
          <button
            key={f.id}
            onClick={() => onSelectFinding(f.id)}
            className={`w-full text-left px-4 py-3 flex gap-3 items-center transition-colors border-b border-hairline ${
              f.id === finding.id ? "bg-glass" : "hover:bg-glass/50"
            }`}
          >
            <SeverityBadge severity={f.severity} size={16} />
            <span className="font-mono text-xs text-text flex-1 truncate">
              {RULE_LABELS[f.rule as keyof typeof RULE_LABELS] || f.rule}
            </span>
          </button>
        ))}
      </div>

      {/* Title */}
      <div className="flex-shrink-0 px-6 py-6 border-b border-hairline flex gap-4 items-start">
        <SeverityBadge severity={finding.severity} size={24} />
        <h2
          className="font-serif italic text-2xl text-text leading-tight"
          style={{ fontSize: "26px" }}
        >
          {RULE_LABELS[finding.rule as keyof typeof RULE_LABELS] ||
            finding.rule}
        </h2>
      </div>

      {/* Data Grid */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-hairline">
        <div className="grid grid-cols-2 gap-6 font-mono text-xs">
          <div>
            <div className="text-text-dim uppercase mb-1">
              {isStellar ? "ACCOUNT(S)" : "IP(S)"}
            </div>
            <div className="text-text space-y-1">
              {finding.ips.map((id) => (
                <div key={id} className="truncate">
                  <NodeLabel id={id} showCopy={isStellar} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-text-dim uppercase mb-1">Observed</div>
            <div className="text-text">{finding.observed}</div>
          </div>
          <div>
            <div className="text-text-dim uppercase mb-1">Threshold</div>
            <div className="text-text">{finding.threshold}</div>
          </div>
          <div>
            <div className="text-text-dim uppercase mb-1">Window</div>
            <div className="text-text text-xs">{windowText}</div>
          </div>
        </div>
      </div>

      {/* Narrative */}
      <div className="flex-shrink-0 px-6 py-6 border-b border-hairline">
        <div className="font-mono text-xs text-text-dim uppercase mb-3">
          THE STORY*
        </div>
        <div
          className="font-serif italic text-lg text-text leading-relaxed"
          style={{ fontSize: "18px", lineHeight: "1.45" }}
        >
          {displayedText}
          {isTyping && <span className="animate-pulse">▌</span>}
        </div>
        {isTyping && (
          <button
            onClick={() => {
              setDisplayedText(finding.narrative);
              setIsTyping(false);
            }}
            className="mt-3 px-3 py-1 rounded border border-hairline font-mono text-xs text-text hover:bg-glass transition-colors"
          >
            Skip
          </button>
        )}
        {/* Visually hidden full text for screen readers */}
        <div className="sr-only">{finding.narrative}</div>
      </div>

      {/* Evidence */}
      <div className="flex-shrink-0 px-6 py-6 border-b border-hairline">
        <div className="font-mono text-xs text-text-dim uppercase mb-4">
          GENERATED FROM THE EVIDENCE*
        </div>
        {isStellar ? (
          <table className="w-full font-mono text-xs text-text">
            <thead>
              <tr className="border-b border-hairline text-text-dim text-left">
                <th className="pb-2">TIME</th>
                <th className="pb-2">FROM</th>
                <th className="pb-2">TO</th>
                <th className="pb-2">ACTION</th>
                <th className="pb-2">AMOUNT</th>
                <th className="pb-2">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {finding.evidence.slice(0, 8).map((e, idx) => (
                <tr key={idx} className="border-b border-hairline">
                  <td className="py-2">
                    {e.txHash ? (
                      <a
                        href={`${stellarNetwork === "mainnet" ? "https://horizon.stellar.org/transactions" : "https://horizon-testnet.stellar.org/transactions"}/${e.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-accent transition-colors"
                      >
                        {formatClockSeconds(e.time)}
                        <ExternalLink size={10} />
                      </a>
                    ) : (
                      formatClockSeconds(e.time)
                    )}
                  </td>
                  <td className="py-2"><NodeLabel id={e.src} /></td>
                  <td className="py-2"><NodeLabel id={e.dst} /></td>
                  <td className="py-2 text-text-dim">{e.action ?? "—"}</td>
                  <td className="py-2">
                    {e.amount ? `${e.amount} ${e.asset ?? ""}`.trim() : "—"}
                  </td>
                  <td className="py-2 text-text-dim">{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full font-mono text-xs text-text">
            <thead>
              <tr className="border-b border-hairline text-text-dim text-left">
                <th className="pb-2">TIME</th>
                <th className="pb-2">SOURCE</th>
                <th className="pb-2">DESTINATION</th>
                <th className="pb-2">PORT</th>
                <th className="pb-2">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {finding.evidence.slice(0, 8).map((e, idx) => (
                <tr key={idx} className="border-b border-hairline">
                  <td className="py-2">{formatClockSeconds(e.time)}</td>
                  <td className="py-2"><NodeLabel id={e.src} /></td>
                  <td className="py-2"><NodeLabel id={e.dst} /></td>
                  <td className="py-2">{e.port ?? "—"}</td>
                  <td className="py-2 text-text-dim">{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="text-xs text-text-dim mt-3">
          {finding.evidenceTotal} rows in total
        </div>
      </div>

      {/* Sparkline Placeholder */}
      <div className="flex-shrink-0 px-6 py-6 border-b border-hairline h-16 flex items-center">
        <div
          className="w-full h-14 border border-hairline rounded"
          style={{
            background:
              "linear-gradient(90deg, var(--accent) 0%, var(--accent) 100%)",
          }}
        />
      </div>

      {/* Buttons */}
      <div className="flex-shrink-0 px-6 py-6 border-b border-hairline flex flex-col gap-3">
        <button
          onClick={() => navigate("/report")}
          className="w-full px-4 py-2 rounded-full bg-text text-bg font-mono text-xs uppercase hover:opacity-90 transition-opacity"
        >
          Open report →
        </button>
        <button
          onClick={() => navigate("/dashboard")}
          className="w-full px-4 py-2 rounded-full border border-hairline text-text font-mono text-xs uppercase hover:bg-glass transition-colors"
        >
          Back to dashboard
        </button>
      </div>

      {/* Footnote */}
      <div className="flex-shrink-0 px-6 py-4 font-mono text-xs text-text-dim text-center border-t border-hairline">
        {isStellar
          ? "Findings are indicators, not confirmed wrongdoing. On-chain activity is public data."
          : "Findings are indicators, not confirmed attacks."}
      </div>
    </div>
  );
}
