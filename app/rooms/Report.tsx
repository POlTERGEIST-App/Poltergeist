import { useAnalysis } from "@/hooks/useAnalysis";
import { EmptyState } from "@/parts/shared/EmptyState";
import { LabelMono } from "@/parts/shared/LabelMono";

export function Report() {
  const { result } = useAnalysis();

  if (!result) {
    return <EmptyState />;
  }

  return (
    <div className="px-6 py-12 bg-paper text-ink">
      <div className="max-w-7xl mx-auto">
        <LabelMono number={4} text="REPORT" />
        <p className="mt-4 text-sm text-paper-dim">
          {result.scenario} • {result.fileName || "Demo"}
        </p>
      </div>
    </div>
  );
}
