import { useRef, useState } from "react";
import { useAnalysis } from "@/hooks/useAnalysis";
import { HeroVisual } from "@/parts/frame/HeroVisual";
import { Dropzone } from "@/parts/upload/Dropzone";
import { DemoScenarioCard } from "@/parts/upload/DemoScenarioCard";
import { SchemaDrawer } from "@/parts/shared/SchemaDrawer";
import { ErrorCard } from "@/parts/shared/ErrorCard";
import { SummoningOverlay } from "@/parts/upload/SummoningOverlay";
import { LabelMono } from "@/parts/shared/LabelMono";
import { SeverityBadge } from "@/parts/shared/SeverityBadge";
import {
  ArrowRight,
  Radar,
  KeyRound,
  ArrowUpRight,
  Activity,
  Moon,
  FileText,
  Play,
  Github,
} from "lucide-react";
import type React from "react";

function Container({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-7xl px-6">{children}</div>;
}

export function Landing() {
  const { result, status, error, runDemo, retry } = useAnalysis();
  const [showSchemaDrawer, setShowSchemaDrawer] = useState(false);
  const [activeTab, setActiveTab] = useState<"graph" | "list">("graph");
  const uploadRef = useRef<HTMLDivElement>(null);

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    uploadRef.current?.querySelector("input")?.focus();
  };

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveTab("list");
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveTab("graph");
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <SummoningOverlay />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <HeroVisual />
        </div>

        <Container>
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Hero text and buttons */}
            <div className="lg:col-span-9 py-20">
              <h1
                className="font-display leading-[1.02] tracking-tighter"
                style={{ fontSize: "clamp(44px, 7vw, 104px)" }}
              >
                <div className="text-text-ghost">Something is moving</div>
                <div className="italic text-text">through your network.</div>
              </h1>

              <p className="mt-6 font-mono text-sm text-text-dim">
                Upload a log. We'll show you what's haunting it.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={scrollToUpload}
                  style={{ height: "44px" }}
                  className="rounded-full bg-text px-6 font-mono text-sm font-medium text-bg transition-opacity hover:opacity-90 flex items-center gap-2"
                >
                  Analyse a log <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => runDemo("port_scan")}
                  disabled={status === "loading"}
                  style={{ height: "44px" }}
                  className="hairline rounded-full border bg-transparent px-6 font-mono text-sm font-medium text-text transition-colors hover:bg-glass disabled:opacity-50 flex items-center gap-2"
                >
                  ▶ Watch it haunt
                </button>
              </div>

              {/* Glass cards and annotation */}
              <div
                className="relative mt-20 hidden md:block"
                style={{ height: "280px" }}
              >
                {/* Card 1 - bottom-left, tilted -4deg */}
                <div
                  className="absolute w-[260px] hairline rounded-[20px] bg-glass p-5 border backdrop-blur-sm"
                  style={{
                    transform: "rotate(-4deg)",
                    left: "0",
                    bottom: "0",
                    fontSize: "clamp(12px, 1vw, 14px)",
                  }}
                >
                  <div className="font-mono text-xs text-text-dim">
                    PORT SCAN*
                  </div>
                  <div className="font-mono text-text mt-1">
                    10 suspicious IPs
                  </div>
                </div>

                {/* Card 2 - right at ~45% height, tilted +3deg */}
                <div
                  className="absolute w-[260px] hairline rounded-[20px] bg-glass p-5 border backdrop-blur-sm"
                  style={{
                    transform: "rotate(3deg)",
                    right: "0",
                    top: "45%",
                    fontSize: "clamp(12px, 1vw, 14px)",
                  }}
                >
                  <div className="font-mono text-xs text-text-dim">
                    BRUTE FORCE*
                  </div>
                  <div className="font-mono text-text mt-1">
                    847 failed attempts
                  </div>
                </div>

                {/* Card 3 - centre-right lower, tilted +2deg */}
                <div
                  className="absolute w-[260px] hairline rounded-[20px] bg-glass p-5 border backdrop-blur-sm"
                  style={{
                    transform: "rotate(2deg)",
                    right: "80px",
                    bottom: "30px",
                    fontSize: "clamp(12px, 1vw, 14px)",
                  }}
                >
                  <div className="font-mono text-xs text-text-dim">
                    DATA EXFILTRATION*
                  </div>
                  <div className="font-mono text-text mt-1">
                    8.7 GB left the network
                  </div>
                </div>

                {/* Annotation with leader line */}
                <div
                  className="absolute pointer-events-none"
                  style={{ left: "140px", top: "80px" }}
                >
                  <svg
                    className="absolute w-24 h-16 -left-12 -top-8"
                    viewBox="0 0 96 64"
                  >
                    <line
                      x1="96"
                      y1="0"
                      x2="10"
                      y2="32"
                      stroke="currentColor"
                      strokeWidth="1"
                      className="text-accent"
                    />
                  </svg>
                  <div className="font-mono text-xs text-accent whitespace-nowrap">
                    10.0.0.5 · PORT_SCAN* · 412/100
                  </div>
                </div>
              </div>

              {/* Mobile stacked cards <768px */}
              <div className="md:hidden mt-20 space-y-4">
                {[
                  { label: "PORT SCAN*", value: "10 suspicious IPs" },
                  { label: "BRUTE FORCE*", value: "847 failed attempts" },
                  {
                    label: "DATA EXFILTRATION*",
                    value: "8.7 GB left the network",
                  },
                ].map((card, i) => (
                  <div
                    key={i}
                    className="w-full hairline rounded-[20px] bg-glass p-5 border backdrop-blur-sm"
                  >
                    <div className="font-mono text-xs text-text-dim">
                      {card.label}
                    </div>
                    <div className="font-mono text-text mt-1">{card.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Badge - hidden below 640px */}
            <div className="hidden lg:flex lg:col-span-3 items-start justify-end pt-10">
              <div
                className="relative p-4"
                style={{ width: "160px", height: "160px" }}
              >
                <svg
                  viewBox="0 0 160 160"
                  className="w-full h-full"
                  xmlns="http://www.w3.org/2000/svg"
                  overflow="visible"
                >
                  {/* Rotating text group */}
                  <g
                    className="badge-spin"
                    style={{
                      animation: "badgeRotate 40s linear infinite",
                      transformBox: "fill-box",
                      transformOrigin: "center",
                    }}
                  >
                    <defs>
                      <path
                        id="circlePath"
                        d="M 80, 80 m -60, 0 a 60,60 0 1,1 120,0 a 60,60 0 1,1 -120,0"
                        fill="none"
                      />
                    </defs>
                    <text
                      className="fill-text-dim font-mono uppercase"
                      style={{
                        fontSize: "10px",
                        letterSpacing: "0.14em",
                      }}
                      {...({
                        textLength: "370",
                        lengthAdjust: "spacing",
                      } as any)}
                    >
                      <textPath
                        href="#circlePath"
                        startOffset="0%"
                        textAnchor="start"
                      >
                        FIND THE GHOST • IN YOUR NETWORK •
                      </textPath>
                    </text>
                  </g>

                  {/* Static hairline circle around star */}
                  <circle
                    cx="80"
                    cy="80"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    className="text-hairline"
                  />

                  {/* Static four-point star at center with concave sides */}
                  <path
                    d="M 80 62 L 83 74 L 95 77 L 83 80 L 86 92 L 80 84 L 74 92 L 77 80 L 65 77 L 77 74 Z"
                    fill="currentColor"
                    className="text-accent"
                  />
                </svg>
                <style>{`@keyframes badgeRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @media (prefers-reduced-motion: reduce) { .badge-spin { animation: none !important; } }`}</style>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Upload Section */}
      <section
        id="upload"
        className="border-t border-hairline bg-bg px-6 py-20 md:py-28"
      >
        <Container>
          <div className="mb-8">
            <LabelMono number={1} text="SUMMON A LOG" />
            <h2
              className="mt-4 font-display text-text-ghost"
              style={{
                fontSize: "clamp(36px, 4.5vw, 64px)",
                lineHeight: "1.05",
              }}
            >
              Drop a log.{" "}
              <span className="italic text-text">Wake the network.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Dropzone - columns 1-8 */}
            <div className="lg:col-span-8">
              <div className="bg-glass p-8 md:p-12 min-h-80">
                <Dropzone variant="full" />
              </div>
              {error && status === "error" && (
                <div className="mt-4">
                  <ErrorCard
                    error={error}
                    onRetry={retry}
                    onViewSchema={() => setShowSchemaDrawer(true)}
                  />
                </div>
              )}
            </div>

            {/* Demo cards - columns 9-12 */}
            <div className="lg:col-span-4 space-y-4">
              <div className="font-mono text-xs text-text-dim uppercase tracking-widest">
                OR SUMMON A DEMO*
              </div>
              <div className="grid grid-cols-1 gap-4">
                <DemoScenarioCard name="port_scan" />
                <DemoScenarioCard name="brute_force" />
                <DemoScenarioCard name="data_exfiltration" />
              </div>
            </div>
          </div>

          {result && (
            <div className="mt-6 hairline rounded-lg bg-glass p-4 border">
              <div className="flex items-center gap-2 font-mono text-sm text-text">
                <div>✓ Analysis loaded: {result.scenario}</div>
                <div className="ml-auto flex gap-2">
                  <button
                    onClick={() => (window.location.href = "/dashboard")}
                    className="text-accent hover:underline"
                  >
                    Open dashboard →
                  </button>
                  <button
                    onClick={() => (window.location.href = "/")}
                    className="text-text-dim hover:text-text"
                  >
                    Start over
                  </button>
                </div>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* How It Works */}
      <section className="border-t border-hairline bg-bg py-20 md:py-28">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-12">
            <div className="lg:col-span-5">
              <LabelMono number={2} text="HOW IT WORKS" />
              <h2
                className="mt-4 font-display text-text-ghost"
                style={{
                  fontSize: "clamp(36px, 4.5vw, 64px)",
                  lineHeight: "1.05",
                }}
              >
                From logs to <span className="italic text-text">answers</span>,
                in moments.
              </h2>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {[
                  {
                    number: "01",
                    title: "Upload",
                    desc: "Drop a .csv or .json log, or load a demo.",
                  },
                  {
                    number: "02",
                    title: "Investigate",
                    desc: "Rules flag suspicious patterns and the graph shows who talked to whom.",
                  },
                  {
                    number: "03",
                    title: "Report",
                    desc: "Export a plain-language incident report with the evidence.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="hairline rounded-sm border bg-glass p-5 hover:border-accent/20 transition-all flex flex-col"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <span className="font-mono text-sm font-medium text-text">
                        {item.number}.
                      </span>
                      <div className="flex-1 h-px bg-hairline" />
                    </div>

                    {/* SVG illustrations */}
                    <div className="mb-4 h-[88px] w-full flex items-center justify-center">
                      {item.number === "01" && (
                        <svg
                          viewBox="0 0 120 120"
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-24 h-24"
                        >
                          <rect
                            x="20"
                            y="20"
                            width="80"
                            height="80"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="40"
                            x2="90"
                            y2="40"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="55"
                            x2="90"
                            y2="55"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="70"
                            x2="90"
                            y2="70"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="85"
                            x2="90"
                            y2="85"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <polygon
                            points="60,30 70,45 50,45"
                            fill="currentColor"
                            className="text-accent"
                          />
                        </svg>
                      )}

                      {item.number === "02" && (
                        <svg
                          viewBox="0 0 120 120"
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-24 h-24"
                        >
                          <circle
                            cx="30"
                            cy="40"
                            r="4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <circle
                            cx="90"
                            cy="40"
                            r="4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <circle
                            cx="30"
                            cy="80"
                            r="4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <circle
                            cx="90"
                            cy="80"
                            r="4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="text-accent"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="4"
                            fill="currentColor"
                            className="text-accent"
                          />
                          <line
                            x1="30"
                            y1="40"
                            x2="60"
                            y2="60"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="90"
                            y1="40"
                            x2="60"
                            y2="60"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="80"
                            x2="60"
                            y2="60"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="90"
                            y1="80"
                            x2="60"
                            y2="60"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                        </svg>
                      )}

                      {item.number === "03" && (
                        <svg
                          viewBox="0 0 120 120"
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-24 h-24"
                        >
                          <rect
                            x="20"
                            y="20"
                            width="80"
                            height="80"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="35"
                            x2="90"
                            y2="35"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="50"
                            x2="85"
                            y2="50"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="62"
                            x2="85"
                            y2="62"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <line
                            x1="30"
                            y1="74"
                            x2="85"
                            y2="74"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-hairline"
                          />
                          <circle
                            cx="80"
                            cy="70"
                            r="12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-accent"
                          />
                        </svg>
                      )}
                    </div>

                    <h3
                      className="font-display text-text"
                      style={{ fontSize: "26px" }}
                    >
                      {item.title}
                    </h3>
                    <p className="text-sm text-text-dim mt-2">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Detection Capabilities */}
      <section className="border-t border-hairline bg-bg py-20 md:py-28">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-12">
            <div className="lg:col-span-5">
              <LabelMono number={3} text="DETECTION" />
              <h2
                className="mt-4 font-display text-text-ghost"
                style={{
                  fontSize: "clamp(36px, 4.5vw, 64px)",
                  lineHeight: "1.05",
                }}
              >
                Spot what others <span className="italic text-text">miss.</span>
              </h2>
            </div>

            <div className="lg:col-span-7">
              <div className="grid sm:grid-cols-2 gap-px bg-hairline rounded-sm overflow-hidden border border-hairline">
                {[
                  {
                    icon: Radar,
                    title: "Port scan detection",
                    desc: "One source touching many ports in a short window.",
                    tag: "RULE · PORT_SCAN",
                  },
                  {
                    icon: KeyRound,
                    title: "Brute-force login detection",
                    desc: "Repeated failed logins against a single service.",
                    tag: "RULE · BRUTE_FORCE",
                  },
                  {
                    icon: ArrowUpRight,
                    title: "Large outbound transfer detection",
                    desc: "Unusually large data leaving for an external address.",
                    tag: "RULE · DATA_EXFILTRATION",
                  },
                  {
                    icon: Activity,
                    title: "Connection burst detection",
                    desc: "Sudden spikes in connection volume from one host.",
                    tag: "RULE · CONNECTION_BURST",
                  },
                  {
                    icon: Moon,
                    title: "Unusual-hour activity",
                    desc: "Activity at times outside the normal pattern.",
                    tag: "RULE · UNUSUAL_HOUR",
                  },
                  {
                    icon: FileText,
                    title: "Forensic reporting",
                    desc: "Findings, evidence and a printable summary.",
                    tag: "OUTPUT · REPORT",
                  },
                ].map((item, i) => (
                  <div key={i} className="group flex flex-col gap-3 p-6 bg-bg">
                    <div className="flex items-start gap-4">
                      <div className="hairline rounded-sm border bg-transparent p-2 flex-shrink-0 group-hover:border-accent transition-colors">
                        <item.icon size={20} className="text-accent" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-sans text-[15px] text-text font-medium">
                          {item.title}
                        </h3>
                        <p className="text-[13px] text-text-dim mt-1 leading-normal">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-dim mt-auto">
                      {item.tag}*
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Investigation Preview */}
      <section className="border-t border-hairline bg-bg py-20 md:py-28">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-12">
            <div className="lg:col-span-5">
              <LabelMono number={4} text="INVESTIGATION" />
              <h2
                className="mt-4 font-display text-text-ghost"
                style={{
                  fontSize: "clamp(36px, 4.5vw, 64px)",
                  lineHeight: "1.05",
                }}
              >
                Visualise. <span className="italic text-text">Understand.</span>
              </h2>
              <p className="mt-4 text-sm text-text-dim max-w-prose">
                Explore network activity with an interactive graph. Select nodes
                to see evidence.
              </p>
              <button
                onClick={() => runDemo("port_scan")}
                className="mt-6 font-mono text-sm text-accent hover:underline"
              >
                See an example →
              </button>
            </div>

            <div className="lg:col-span-7">
              <div
                className="hairline rounded-sm border bg-glass backdrop-blur-sm overflow-hidden flex flex-col"
                style={{ minHeight: "440px" }}
              >
                {/* TOP BAR */}
                <div className="flex items-center justify-between px-4 h-10 border-b border-hairline flex-shrink-0">
                  <span className="font-mono text-xs uppercase tracking-widest text-text-dim">
                    INVESTIGATION · PORT_SCAN*
                  </span>
                  <div
                    role="tablist"
                    aria-label="Investigation view"
                    className="flex items-center gap-1"
                  >
                    <button
                      role="tab"
                      id="tab-graph"
                      aria-selected={activeTab === "graph"}
                      aria-controls="tabpanel-graph"
                      tabIndex={activeTab === "graph" ? 0 : -1}
                      onClick={() => setActiveTab("graph")}
                      onKeyDown={handleTabKeyDown}
                      className={`font-mono text-xs px-1 pb-0.5 transition-colors ${
                        activeTab === "graph"
                          ? "text-text border-b-[1px] border-accent"
                          : "text-text-dim hover:text-text"
                      }`}
                    >
                      Graph
                    </button>
                    <span className="text-text-dim" aria-hidden="true">
                      |
                    </span>
                    <button
                      role="tab"
                      id="tab-list"
                      aria-selected={activeTab === "list"}
                      aria-controls="tabpanel-list"
                      tabIndex={activeTab === "list" ? 0 : -1}
                      onClick={() => setActiveTab("list")}
                      onKeyDown={handleTabKeyDown}
                      className={`font-mono text-xs px-1 pb-0.5 transition-colors ${
                        activeTab === "list"
                          ? "text-text border-b-[1px] border-accent"
                          : "text-text-dim hover:text-text"
                      }`}
                    >
                      List
                    </button>
                  </div>
                </div>

                {/* MAIN AREA */}
                <div className="flex-1 flex flex-col md:flex-row gap-0 overflow-hidden">
                  {/* GRAPH AREA */}
                  <div
                    id="tabpanel-graph"
                    aria-labelledby="tab-graph"
                    role="tabpanel"
                    aria-label="Preview of the investigation graph"
                    className={`flex-1 md:w-[62%] relative p-4 flex items-center justify-center transition-opacity duration-200 ${
                      activeTab === "graph"
                        ? "opacity-100"
                        : "opacity-0 pointer-events-none"
                    }`}
                  >
                    {/* Legend */}
                    <div
                      className="absolute top-3 left-3 font-mono text-text-dim pointer-events-none"
                      style={{ fontSize: "10px", letterSpacing: "0.08em" }}
                    >
                      ○ normal ◉ flagged
                    </div>

                    <svg
                      viewBox="0 0 320 220"
                      className="w-full h-full"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      {/* Concentric radar rings */}
                      <circle
                        cx="160"
                        cy="110"
                        r="80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                        className="text-hairline"
                        opacity="0.3"
                      />
                      <circle
                        cx="160"
                        cy="110"
                        r="50"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                        className="text-hairline"
                        opacity="0.3"
                      />
                      <circle
                        cx="160"
                        cy="110"
                        r="20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                        className="text-hairline"
                        opacity="0.3"
                      />

                      {/* Normal nodes (grey) */}
                      <circle
                        cx="80"
                        cy="50"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                      />
                      <circle
                        cx="240"
                        cy="60"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                      />
                      <circle
                        cx="260"
                        cy="150"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                      />
                      <circle
                        cx="200"
                        cy="190"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                      />
                      <circle
                        cx="80"
                        cy="170"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                      />
                      <circle
                        cx="40"
                        cy="120"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                      />

                      {/* Ghost nodes at 30% opacity */}
                      <circle
                        cx="120"
                        cy="40"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                        opacity="0.3"
                      />
                      <circle
                        cx="200"
                        cy="80"
                        r="6"
                        fill="currentColor"
                        className="text-text-ghost"
                        opacity="0.3"
                      />

                      {/* Normal edges */}
                      <line
                        x1="80"
                        y1="50"
                        x2="160"
                        y2="110"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-hairline"
                      />
                      <line
                        x1="240"
                        y1="60"
                        x2="160"
                        y2="110"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-hairline"
                      />
                      <line
                        x1="260"
                        y1="150"
                        x2="160"
                        y2="110"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-hairline"
                      />
                      <line
                        x1="200"
                        y1="190"
                        x2="160"
                        y2="110"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-hairline"
                      />
                      <line
                        x1="80"
                        y1="170"
                        x2="160"
                        y2="110"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-hairline"
                      />
                      <line
                        x1="40"
                        y1="120"
                        x2="160"
                        y2="110"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-hairline"
                      />

                      {/* Orange dashed edges from flagged node */}
                      <line
                        x1="160"
                        y1="110"
                        x2="80"
                        y2="50"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        className="text-accent flagged-edge"
                        opacity="0"
                        style={{
                          animation: "fadeInEdge 10s ease-in-out infinite",
                        }}
                      />
                      <line
                        x1="160"
                        y1="110"
                        x2="240"
                        y2="60"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        className="text-accent flagged-edge"
                        opacity="0"
                        style={{
                          animation: "fadeInEdge 10s ease-in-out 2s infinite",
                        }}
                      />
                      <line
                        x1="160"
                        y1="110"
                        x2="260"
                        y2="150"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        className="text-accent flagged-edge"
                        opacity="0"
                        style={{
                          animation: "fadeInEdge 10s ease-in-out 4s infinite",
                        }}
                      />

                      {/* Flagged node with layers */}
                      {/* Outer halo */}
                      <circle
                        cx="160"
                        cy="110"
                        r="18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-accent halo"
                        opacity="0.2"
                        style={{
                          animation: "pulseHalo 6s ease-in-out infinite",
                        }}
                      />
                      {/* Wireframe ring */}
                      <circle
                        cx="160"
                        cy="110"
                        r="10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                        className="text-accent"
                        opacity="0.6"
                      />
                      {/* Orange core */}
                      <circle
                        cx="160"
                        cy="110"
                        r="5"
                        fill="currentColor"
                        className="text-accent"
                      />
                    </svg>

                    {/* Annotation anchored to flagged node */}
                    <div
                      className="absolute pointer-events-none"
                      style={{
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      {/* Orange dot at the node */}
                      <div
                        className="absolute w-2 h-2 rounded-full bg-accent"
                        style={{ left: "-4px", top: "-4px" }}
                      />

                      {/* Leader line going up-right */}
                      <svg
                        width="48"
                        height="48"
                        viewBox="0 0 48 48"
                        style={{
                          position: "absolute",
                          left: "-24px",
                          top: "-24px",
                        }}
                        aria-hidden="true"
                      >
                        <line
                          x1="0"
                          y1="24"
                          x2="48"
                          y2="0"
                          stroke="currentColor"
                          strokeWidth="0.5"
                          className="text-hairline"
                        />
                      </svg>

                      {/* Caption at leader end */}
                      <span
                        className="absolute font-mono text-[11px] text-text-dim whitespace-nowrap"
                        style={{ left: "32px", top: "-18px" }}
                      >
                        10.0.0.5 · PORT_SCAN* · 412/100
                      </span>
                    </div>
                  </div>

                  {/* LIST AREA */}
                  <div
                    id="tabpanel-list"
                    aria-labelledby="tab-list"
                    role="tabpanel"
                    className={`flex-1 md:w-[62%] relative p-4 flex flex-col transition-opacity duration-200 ${
                      activeTab === "list"
                        ? "opacity-100"
                        : "opacity-0 pointer-events-none"
                    }`}
                  >
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-hairline">
                          <th className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-dim text-left p-2">
                            Severity
                          </th>
                          <th className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-dim text-left p-2">
                            Rule
                          </th>
                          <th className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-dim text-left p-2">
                            IP
                          </th>
                          <th className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-dim text-left p-2">
                            Observed / Limit
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* Row 1: HIGH – highlighted */}
                        <tr className="border-b border-hairline bg-glass/50 border-l-2 border-l-accent">
                          <td className="p-2 font-mono text-xs">
                            <SeverityBadge severity="high" />
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            Possible port scan
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            10.0.0.5
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            412 / 100
                          </td>
                        </tr>
                        {/* Row 2: MED */}
                        <tr className="border-b border-hairline">
                          <td className="p-2 font-mono text-xs">
                            <SeverityBadge severity="medium" />
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            Connection burst
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            10.0.0.9
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            86 / 60
                          </td>
                        </tr>
                        {/* Row 3: LOW */}
                        <tr className="border-b border-hairline">
                          <td className="p-2 font-mono text-xs">
                            <SeverityBadge severity="low" />
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            Unusual hour access
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            10.0.0.14
                          </td>
                          <td className="p-2 font-mono text-xs text-text">
                            3 / 2
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Note below table */}
                    <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-text-dim">
                      SAME FINDINGS, LIST VIEW*
                    </div>
                  </div>

                  {/* DETAILS PANEL */}
                  <div className="hidden md:flex md:w-[38%] flex-col border-l border-hairline overflow-y-auto">
                    <div className="p-5 space-y-4">
                      <SeverityBadge severity="high" />

                      <p
                        className="font-display italic text-text"
                        style={{ fontSize: "24px" }}
                      >
                        Possible port scan
                      </p>

                      {/* 2-col grid */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-hairline pt-3 text-xs">
                        <div>
                          <div className="font-mono text-text-dim">IP</div>
                          <div className="font-mono text-text">10.0.0.5</div>
                        </div>
                        <div>
                          <div className="font-mono text-text-dim">
                            Observed
                          </div>
                          <div className="font-mono text-text">412</div>
                        </div>
                        <div>
                          <div className="font-mono text-text-dim">
                            Threshold
                          </div>
                          <div className="font-mono text-text">100</div>
                        </div>
                        <div>
                          <div className="font-mono text-text-dim">Window</div>
                          <div className="font-mono text-text">02:14–02:19</div>
                        </div>
                      </div>

                      {/* Story */}
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-dim">
                          THE STORY*
                        </span>
                        <p
                          className="font-display italic text-text-dim mt-2"
                          style={{ fontSize: "14px", lineHeight: "1.4" }}
                        >
                          "At 02:14, 10.0.0.5 began knocking on 412 doors in
                          five minutes…"
                        </p>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-dim mt-1 block">
                          GENERATED FROM THE EVIDENCE*
                        </span>
                      </div>

                      {/* Activity sparkline */}
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-dim">
                          ACTIVITY*
                        </span>
                        <svg viewBox="0 0 100 32" className="w-full h-8 mt-2">
                          <polyline
                            points="0,24 10,22 20,20 30,15 40,8 50,10 60,18 70,22 80,24 90,26 100,28"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-accent"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* REPLAY BAR */}
                <div className="flex items-center gap-3 px-4 h-14 border-t border-hairline flex-shrink-0 bg-glass/50">
                  <button
                    tabIndex={-1}
                    aria-hidden="true"
                    className="text-text-dim hover:text-text transition-colors pointer-events-none"
                  >
                    <Play size={14} />
                  </button>
                  <span className="font-mono text-xs text-text-dim">1x</span>
                  <span className="font-mono text-sm text-text">02:14:07</span>
                  <div className="flex-1 relative h-px bg-hairline group">
                    {/* Ticks */}
                    <div className="absolute top-1/2 -translate-y-1/2 left-[20%] w-px h-3 bg-accent" />
                    <div className="absolute top-1/2 -translate-y-1/2 left-[35%] w-px h-3 bg-accent" />
                    <div className="absolute top-1/2 -translate-y-1/2 left-[50%] w-px h-3 bg-accent" />
                    <div className="absolute top-1/2 -translate-y-1/2 left-[65%] w-px h-3 bg-accent" />
                    {/* Playhead */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-accent playhead"
                      style={{
                        animation: "movePlayhead 10s ease-in-out infinite",
                      }}
                    />
                  </div>
                  <span className="font-mono text-xs text-text-dim">
                    02:31:00
                  </span>
                </div>

                <style>{`
                  @keyframes pulseHalo {
                    0%, 100% {
                      r: 10px;
                      opacity: 0.2;
                    }
                    50% {
                      r: 18px;
                      opacity: 0;
                    }
                  }
                  @keyframes movePlayhead {
                    0%, 100% {
                      left: 0%;
                    }
                    50% {
                      left: 40%;
                    }
                  }
                  @keyframes fadeInEdge {
                    0%, 100% {
                      opacity: 0;
                    }
                    40%, 60% {
                      opacity: 1;
                    }
                  }
                  @media (prefers-reduced-motion: reduce) {
                    .halo,
                    .playhead {
                      animation: none !important;
                    }
                    .flagged-edge {
                      animation: none !important;
                      opacity: 1 !important;
                    }
                  }
                `}</style>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Built for Deeper Investigations */}
      <section className="border-t border-hairline bg-bg py-20 md:py-28">
        <Container>
          <div className="text-center">
            <h2
              className="font-display text-text-ghost mx-auto"
              style={{
                fontSize: "clamp(36px, 4.5vw, 64px)",
                lineHeight: "1.05",
                maxWidth: "18ch",
              }}
            >
              Built for deeper investigations.
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-px bg-hairline rounded-sm overflow-hidden border border-hairline max-w-[900px] mx-auto">
            {[
              {
                icon: Activity,
                title: "Fast analysis",
                desc: "Results in seconds",
              },
              {
                icon: FileText,
                title: "Clear evidence",
                desc: "Every finding shows why it was flagged",
              },
              {
                icon: Radar,
                title: "For researchers",
                desc: "Admins and builders",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-bg p-6 flex flex-col items-center text-center"
              >
                <item.icon size={20} className="text-accent" />
                <p className="font-mono text-sm font-medium text-text mt-3">
                  {item.title}
                </p>
                <p className="text-sm text-text-dim mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="border-t border-hairline bg-bg py-20 md:py-28">
        <Container>
          <div className="text-center">
            <h2
              className="font-display text-text"
              style={{
                fontSize: "clamp(36px, 4.5vw, 64px)",
                lineHeight: "1.05",
              }}
            >
              Upload your log and let Poltergeist do the rest.
            </h2>
            <button
              onClick={scrollToUpload}
              className="mt-8 rounded-full bg-text px-6 py-3 font-mono text-sm font-medium text-bg transition-opacity hover:opacity-90 inline-flex items-center gap-2"
            >
              Analyse a log <ArrowRight size={14} />
            </button>
          </div>
        </Container>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline bg-bg px-6 py-12">
        <Container>
          <div className="flex items-center justify-between gap-4 mb-8">
            <span className="font-display text-lg tracking-widest">
              POLTERGEIST°
            </span>
            <div className="flex gap-6 text-sm text-text-dim">
              <a href="#" className="hover:text-text">
                Docs
              </a>
              <a href="#" className="hover:text-text">
                Privacy
              </a>
              <a href="#" className="hover:text-text">
                Terms
              </a>
              <a href="#" className="hover:text-text">
                Support
              </a>
            </div>
            <Github size={20} className="text-text-dim" />
          </div>

          <div className="border-t border-hairline pt-8 flex items-center justify-between gap-4 text-xs text-text-dim">
            <span>© 2026 Poltergeist</span>
            <span>Find. Analyse. Contain.</span>
          </div>
        </Container>
      </footer>

      <SchemaDrawer
        open={showSchemaDrawer}
        onClose={() => setShowSchemaDrawer(false)}
      />
    </div>
  );
}
