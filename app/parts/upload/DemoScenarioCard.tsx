import { ScenarioName } from "@/contract";
import { useAnalysis } from "@/hooks/useAnalysis";
import { Activity, Orbit, Radio, Zap } from "lucide-react";

interface DemoScenarioCardProps {
  name: ScenarioName;
}

const scenarios: Record<
  ScenarioName,
  { icon: React.ReactNode; title: string; description: string }
> = {
  brute_force: {
    icon: <Radio className="text-accent" size={20} />,
    title: "Brute force",
    description: "Credential-guessing attack",
  },
  port_scan: {
    icon: <Activity className="text-accent" size={20} />,
    title: "Port scan",
    description: "Network reconnaissance",
  },
  data_exfiltration: {
    icon: <Zap className="text-accent" size={20} />,
    title: "Data exfiltration",
    description: "Suspicious data transfer",
  },
  stellar_account: {
    icon: <Orbit className="text-accent" size={20} />,
    title: "Stellar account",
    description: "Analyse an on-chain account",
  },
  stellar_demo: {
    icon: <Orbit className="text-accent" size={20} />,
    title: "Stellar demo",
    description: "Synthetic on-chain patterns",
  },
};

export function DemoScenarioCard({ name }: DemoScenarioCardProps) {
  const { runDemo } = useAnalysis();
  const scenario = scenarios[name];

  return (
    <button
      onClick={() => runDemo(name)}
      className="hairline flex flex-col gap-3 rounded-lg border bg-transparent p-4 transition-all hover:bg-glass hover:border-accent/30 hover:-translate-y-0.5 active:translate-y-0"
      style={{ transition: "background 0.2s, border-color 0.2s, transform 0.15s" }}
      aria-label={`Load ${scenario.title} demo scenario`}
    >
      <div className="flex items-center gap-2">
        {scenario.icon}
        <span className="font-mono text-sm font-medium text-text">
          {scenario.title}
        </span>
      </div>
      <div className="text-left">
        <p className="text-xs text-text-dim">{scenario.description}</p>
        <p className="mt-1 font-mono text-xs text-text-dim">~2,400 events</p>
      </div>
    </button>
  );
}
