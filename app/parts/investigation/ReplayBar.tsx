import {
  useRef,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useContext,
} from "react";
import {
  Play,
  Pause,
  RotateCcw,
  X,
  ChevronDown,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnalysisContext } from "@/session/AnalysisProvider";
import { formatEpochSeconds } from "@/format";

/**
 * ReplayBar: interactive timeline with play controls, speed, and seeking.
 * Row 3 of Investigation room grid (56px height).
 * Features: play/pause button, speed control, timeline slider with ticks,
 * current/end time, follow toggle, exit button.
 */
export function ReplayBar() {
  const ctx = useContext(AnalysisContext);
  if (!ctx) return null;

  const {
    result,
    replay,
    replayTime,
    timeBounds,
    startReplay,
    pauseReplay,
    resumeReplay,
    seekReplay,
    setReplaySpeed,
    toggleFollow,
    stopReplay,
  } = ctx;

  const { status, speed, follow } = replay;

  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverTickIndex, setHoverTickIndex] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Build tick positions from timeline events and finding starts
  const ticks = useMemo(() => {
    if (!result || !timeBounds) return [];

    const tickSet = new Map<number, { ip?: string; label: string }>();

    // Timeline events
    result.timeline.forEach((event) => {
      const ms = new Date(event.t).getTime();
      tickSet.set(ms, { ip: event.ip, label: event.ip });
    });

    // Finding starts
    result.findings.forEach((finding) => {
      const ms = new Date(finding.timeRange[0]).getTime();
      const existing = tickSet.get(ms);
      if (existing) {
        existing.label = `${existing.label}, ${finding.rule}`;
      } else {
        tickSet.set(ms, { label: `${finding.rule} starts` });
      }
    });

    return Array.from(tickSet.entries()).map(([ms, data]) => ({
      ms,
      ...data,
    }));
  }, [result, timeBounds]);

  // Handle slider interaction
  const handleSliderClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!sliderRef.current || !timeBounds) return;

      const rect = sliderRef.current.getBoundingClientRect();
      const fraction = (e.clientX - rect.left) / rect.width;
      const targetMs =
        timeBounds.start + fraction * (timeBounds.end - timeBounds.start);

      seekReplay(targetMs);
      setIsDragging(false);
    },
    [timeBounds, seekReplay],
  );

  // Handle slider drag
  const handleSliderMouseDown = useCallback(() => {
    setIsDragging(true);
    pauseReplay();
  }, [pauseReplay]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!sliderRef.current || !timeBounds) return;

      const rect = sliderRef.current.getBoundingClientRect();
      const fraction = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width),
      );
      const targetMs =
        timeBounds.start + fraction * (timeBounds.end - timeBounds.start);

      seekReplay(targetMs);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, timeBounds, seekReplay]);

  // Keyboard controls on slider
  const handleSliderKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!timeBounds || !replayTime) return;

      const range = timeBounds.end - timeBounds.start;
      const twoPercent = range * 0.02;

      switch (e.key) {
        case "ArrowRight":
          e.preventDefault();
          seekReplay(replayTime + twoPercent);
          break;
        case "ArrowLeft":
          e.preventDefault();
          seekReplay(replayTime - twoPercent);
          break;
        case "Home":
          e.preventDefault();
          seekReplay(timeBounds.start);
          break;
        case "End":
          e.preventDefault();
          seekReplay(timeBounds.end);
          break;
        case "PageDown": {
          e.preventDefault();
          const nextTick = ticks.find((t) => t.ms > replayTime);
          if (nextTick) seekReplay(nextTick.ms);
          break;
        }
        case "PageUp": {
          e.preventDefault();
          const prevTick = [...ticks].reverse().find((t) => t.ms < replayTime);
          if (prevTick) seekReplay(prevTick.ms);
          break;
        }
        case " ":
          e.preventDefault();
          if (status === "playing") {
            pauseReplay();
          } else if (status === "paused" || status === "ended") {
            resumeReplay();
          } else {
            startReplay();
          }
          break;
      }
    },
    [
      timeBounds,
      replayTime,
      ticks,
      status,
      seekReplay,
      pauseReplay,
      resumeReplay,
      startReplay,
    ],
  );

  // Global Space key handler (when focus is not in input)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;

      // Don't interfere if focus is in an input, select, or button
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "BUTTON" ||
        target.tagName === "TEXTAREA"
      ) {
        return;
      }

      e.preventDefault();
      if (status === "playing") {
        pauseReplay();
      } else if (status === "paused" || status === "ended") {
        resumeReplay();
      } else {
        startReplay();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [status, pauseReplay, resumeReplay, startReplay]);

  if (!result || !timeBounds || status === "off") {
    // Idle mode: show start time and empty track
    if (!timeBounds) return null;

    return (
      <div
        className="border-t border-hairline px-6 py-3 h-14 flex items-center gap-4"
        style={{ overflow: "hidden" }}
      >
        {/* Play button */}
        <button
          onClick={startReplay}
          aria-label="Play replay"
          className="p-1 flex-shrink-0 hover:bg-glass rounded transition-colors"
        >
          <Play size={16} className="text-text" />
        </button>

        {/* Speed (not shown in idle) */}
        <div className="font-mono text-xs text-text-dim flex-shrink-0">1x</div>

        {/* Start time */}
        <div className="font-mono text-xs text-text-dim flex-shrink-0">
          {formatEpochSeconds(timeBounds.start)}
        </div>

        {/* Empty track */}
        <div
          ref={sliderRef}
          className="flex-1 relative h-6 border border-hairline rounded-sm bg-glass/20 min-w-0 cursor-pointer"
        >
          {ticks.map((tick, idx) => {
            const fraction =
              (tick.ms - timeBounds.start) /
              (timeBounds.end - timeBounds.start);
            const left = `${fraction * 100}%`;
            return (
              <div
                key={idx}
                className="absolute top-1/2 w-px h-3 bg-accent -translate-y-1/2"
                style={{ left }}
              />
            );
          })}
        </div>

        {/* End time */}
        <div className="font-mono text-xs text-text-dim flex-shrink-0 hidden sm:block">
          {formatEpochSeconds(timeBounds.end)}
        </div>

        {/* Replay the haunting label */}
        <div className="font-mono text-xs text-text-dim flex-shrink-0 hidden md:block">
          Replay the haunting
        </div>
      </div>
    );
  }

  // Playing/Paused/Ended mode
  if (!timeBounds) return null;

  const fraction =
    replayTime !== null
      ? (replayTime - timeBounds.start) / (timeBounds.end - timeBounds.start)
      : 0;

  const isPlaying = status === "playing";
  const isEnded = status === "ended";

  return (
    <div
      className="border-t border-hairline px-6 py-3 h-14 flex items-center gap-4"
      style={{ overflow: "auto" }}
    >
      {/* Play/Pause button */}
      <button
        onClick={() => {
          if (isPlaying) {
            pauseReplay();
          } else if (isEnded) {
            resumeReplay();
          } else {
            resumeReplay();
          }
        }}
        aria-label={
          isPlaying
            ? "Pause replay"
            : isEnded
              ? "Replay again"
              : "Resume replay"
        }
        className="p-1 flex-shrink-0 hover:bg-glass rounded transition-colors"
      >
        {isEnded ? (
          <RotateCcw size={16} className="text-text" />
        ) : isPlaying ? (
          <Pause size={16} className="text-text" />
        ) : (
          <Play size={16} className="text-text" />
        )}
      </button>

      {/* Speed control (shown on larger screens or in menu) */}
      <div className="hidden sm:flex gap-2 flex-shrink-0">
        {[1, 2, 4].map((s) => (
          <button
            key={s}
            onClick={() => setReplaySpeed(s as 1 | 2 | 4)}
            aria-pressed={speed === s}
            className={`px-2 py-1 font-mono text-xs rounded transition-colors ${
              speed === s
                ? "bg-accent text-bg"
                : "border border-hairline text-text hover:bg-glass"
            }`}
          >
            {s}x
          </button>
        ))}
      </div>

      {/* Current time */}
      <div className="font-mono text-sm text-text flex-shrink-0 w-16">
        {replayTime !== null ? formatEpochSeconds(replayTime) : "00:00:00"}
        <div className="font-mono text-xs text-text-dim">UTC</div>
      </div>

      {/* Timeline slider */}
      <div
        ref={sliderRef}
        role="slider"
        tabIndex={0}
        aria-label="Replay position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(fraction * 100)}
        aria-valuetext={`${formatEpochSeconds(replayTime || timeBounds.start)} UTC, ${
          ticks.filter((t) => t.ms <= (replayTime || timeBounds.start)).length
        } of ${ticks.length} events`}
        onClick={handleSliderClick}
        onMouseDown={handleSliderMouseDown}
        onKeyDown={handleSliderKeyDown}
        className="flex-1 relative h-6 border border-hairline rounded-sm bg-glass/20 min-w-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent"
      >
        {/* Progress bar */}
        <div
          className="absolute top-0 left-0 h-full bg-accent/60 rounded-sm transition-all"
          style={{ width: `${fraction * 100}%` }}
        />

        {/* Event ticks */}
        {ticks.map((tick, idx) => {
          const tickFraction =
            (tick.ms - timeBounds.start) / (timeBounds.end - timeBounds.start);
          const tickLeft = `${tickFraction * 100}%`;
          const isHovered = hoverTickIndex === idx;

          return (
            <div
              key={idx}
              className="absolute top-0 h-full"
              style={{ left: tickLeft }}
            >
              {/* Tick */}
              <div
                className="absolute top-1/2 w-px h-3 bg-accent -translate-y-1/2 cursor-pointer hover:h-4"
                onClick={(e) => {
                  e.stopPropagation();
                  seekReplay(tick.ms);
                }}
                onMouseEnter={() => setHoverTickIndex(idx)}
                onMouseLeave={() => setHoverTickIndex(null)}
              />

              {/* Tooltip */}
              {isHovered && (
                <div className="absolute bottom-full mb-2 -translate-x-1/2 bg-bg border border-hairline rounded px-2 py-1 font-mono text-xs text-text-dim whitespace-nowrap z-10 pointer-events-none">
                  {formatEpochSeconds(tick.ms)} · {tick.ip || tick.label}
                </div>
              )}
            </div>
          );
        })}

        {/* Playhead (orange dot with halo when playing) */}
        <div
          className={`absolute top-1/2 w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent transition-all ${
            isPlaying ? "shadow-lg shadow-accent/50" : ""
          }`}
          style={{ left: `${fraction * 100}%` }}
        />
      </div>

      {/* End time (hidden on small screens) */}
      <div className="font-mono text-xs text-text-dim flex-shrink-0 hidden sm:block">
        {formatEpochSeconds(timeBounds.end)}
      </div>

      {/* Follow toggle */}
      <button
        onClick={toggleFollow}
        role="switch"
        aria-checked={follow}
        aria-label="Follow story"
        className={`p-1 flex-shrink-0 rounded transition-colors hidden sm:flex ${
          follow ? "bg-accent/20 text-accent" : "text-text-dim hover:bg-glass"
        }`}
      >
        <Volume2 size={16} />
      </button>

      {/* Exit replay button */}
      <button
        onClick={stopReplay}
        aria-label="Exit replay"
        className="p-1 flex-shrink-0 hover:bg-glass rounded transition-colors text-text-dim hover:text-text"
      >
        <X size={16} />
      </button>

      {/* Menu button for small screens */}
      <div className="relative sm:hidden flex-shrink-0">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="p-1 hover:bg-glass rounded transition-colors"
          aria-label="Replay menu"
        >
          <ChevronDown size={16} className="text-text" />
        </button>

        {showMenu && (
          <div className="absolute bottom-full right-0 mb-2 bg-bg border border-hairline rounded shadow-lg p-2 space-y-2 z-20">
            {/* Speed */}
            <div className="font-mono text-xs text-text-dim mb-2">Speed</div>
            <div className="flex gap-1">
              {[1, 2, 4].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setReplaySpeed(s as 1 | 2 | 4);
                    setShowMenu(false);
                  }}
                  aria-pressed={speed === s}
                  className={`px-2 py-1 font-mono text-xs rounded transition-colors ${
                    speed === s
                      ? "bg-accent text-bg"
                      : "border border-hairline text-text hover:bg-glass"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            {/* Follow toggle */}
            <button
              onClick={() => {
                toggleFollow();
                setShowMenu(false);
              }}
              role="switch"
              aria-checked={follow}
              className={`w-full px-2 py-1 font-mono text-xs rounded transition-colors text-left ${
                follow
                  ? "bg-accent/20 text-accent"
                  : "border border-hairline text-text hover:bg-glass"
              }`}
            >
              {follow ? "✓ Follow" : "Follow"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
