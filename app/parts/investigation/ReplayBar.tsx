import { Finding } from "@/contract";
import { formatClock } from "@/format";
import { Play } from "lucide-react";

interface ReplayBarProps {
  selectedFinding: Finding | null;
}

/**
 * Static replay bar for now. Shows:
 * - Play icon (disabled)
 * - "1x" speed (disabled)
 * - Selected finding's start time
 * - Empty hairline track with event ticks
 * - End time
 * - "REPLAY: NEXT STEP*" note
 */
export function ReplayBar({ selectedFinding }: ReplayBarProps) {
  if (!selectedFinding) {
    return (
      <div className="border-t border-hairline px-6 py-3 h-14 flex items-center gap-4 opacity-50">
        <div className="font-mono text-xs text-text-dim">
          REPLAY (coming next step)
        </div>
      </div>
    );
  }

  const startTime = formatClock(selectedFinding.timeRange[0]);
  const endTime = formatClock(selectedFinding.timeRange[1]);
  const durationMs =
    new Date(selectedFinding.timeRange[1]).getTime() -
    new Date(selectedFinding.timeRange[0]).getTime();

  return (
    <div
      className="border-t border-hairline py-3 h-14 flex items-center gap-4"
      style={{ paddingLeft: "24px", paddingRight: "24px" }}
    >
      {/* Play button (disabled) */}
      <button
        disabled
        aria-label="Play (disabled until step 6)"
        className="p-1 opacity-40 cursor-not-allowed flex-shrink-0"
      >
        <Play size={16} className="text-text" />
      </button>

      {/* Speed (disabled) */}
      <div className="font-mono text-xs text-text-dim flex-shrink-0">1x</div>

      {/* Start time */}
      <div className="font-mono text-xs text-text-dim flex-shrink-0">
        {startTime}
      </div>

      {/* Timeline track */}
      <div className="flex-1 relative h-6 border border-hairline rounded-sm bg-glass/20 min-w-0">
        {/* Event ticks - placeholder */}
        <div className="absolute top-1/2 left-1/4 w-px h-3 bg-hairline -translate-y-1/2" />
        <div className="absolute top-1/2 left-1/2 w-px h-3 bg-hairline -translate-y-1/2" />
        <div className="absolute top-1/2 right-1/4 w-px h-3 bg-hairline -translate-y-1/2" />
      </div>

      {/* End time */}
      <div className="font-mono text-xs text-text-dim flex-shrink-0">
        {endTime}
      </div>
    </div>
  );
}
