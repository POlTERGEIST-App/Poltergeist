import { useAnalysis } from "@/hooks/useAnalysis";
import { EmptyState } from "@/parts/shared/EmptyState";
import { LabelMono } from "@/parts/shared/LabelMono";

export function Investigation() {
  const { result } = useAnalysis();

  if (!result) {
    return <EmptyState />;
  }

  return (
    <div className="px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <LabelMono number={3} text="INVESTIGATION" />
        <p className="mt-4 text-sm text-text-dim">
          {result.scenario} • {result.fileName || "Demo"}
        </p>
      </div>
    </div>
  );
}
