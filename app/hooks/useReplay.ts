import { useEffect, useRef, useCallback, useContext } from "react";
import { AnalysisContext } from "@/session/AnalysisProvider";

const REPLAY_SECONDS = 18;

export function useReplay() {
  const ctx = useContext(AnalysisContext);
  if (!ctx) {
    throw new Error("useReplay must be used inside AnalysisProvider");
  }

  const { replay, replayTime, timeBounds, result, selectFinding } = ctx;
  const { status, speed, follow } = replay;

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const revealedIdsRef = useRef<Set<string>>(new Set());
  const lastSelectionRef = useRef<string | null>(null);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Animation loop for playing
  useEffect(() => {
    if (status !== "playing" || replayTime === null || !timeBounds) return;

    const animate = (now: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = now;
      }

      const dtReal = now - lastTimeRef.current;
      lastTimeRef.current = now;

      const totalRange = timeBounds.end - timeBounds.start;
      const advanceMs =
        ((dtReal * totalRange) / (REPLAY_SECONDS * 1000)) * speed;

      const newTime = replayTime + advanceMs;

      // Check if reached end
      if (newTime >= timeBounds.end) {
        ctx.setReplayTime(timeBounds.end);
        ctx.pauseReplay();
        return;
      }

      ctx.setReplayTime(newTime);
      rafRef.current = requestAnimationFrame(animate);
    };

    // Check if tab is hidden
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
        }
      } else {
        lastTimeRef.current = 0;
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      lastTimeRef.current = 0;
    };
  }, [status, replayTime, timeBounds, speed, ctx]);

  // Reduced motion: step event to event
  useEffect(() => {
    if (
      !prefersReducedMotion ||
      status !== "playing" ||
      !result ||
      replayTime === null ||
      !timeBounds
    ) {
      return;
    }

    const timeline = result.timeline;
    if (timeline.length === 0) return;

    // Find next event after current replayTime
    const nextEvent = timeline.find(
      (e) => new Date(e.t).getTime() > replayTime,
    );

    if (!nextEvent) {
      // No more events, end replay
      ctx.pauseReplay();
      return;
    }

    const nextMs = new Date(nextEvent.t).getTime();

    const timer = setTimeout(() => {
      ctx.setReplayTime(nextMs);
    }, 1200); // Step every 1200ms in reduced motion mode

    return () => clearTimeout(timer);
  }, [prefersReducedMotion, status, replayTime, result, timeBounds, ctx]);

  // Follow story: select finding when it starts
  useEffect(() => {
    if (!follow || replayTime === null || !result || status === "off") return;

    const findings = result.findings;
    for (const finding of findings) {
      const startMs = new Date(finding.timeRange[0]).getTime();
      const prevReplayTime = replayTime - 100; // Check if we just crossed threshold

      if (prevReplayTime <= startMs && startMs <= replayTime) {
        // Finding just started
        if (lastSelectionRef.current !== finding.id) {
          selectFinding(finding.id);
          lastSelectionRef.current = finding.id;
        }
        break;
      }
    }
  }, [follow, replayTime, result, status, selectFinding]);

  // Track revealed nodes
  const getRevealedIds = useCallback(
    (currentTime: number): { nodes: Set<string>; edges: Set<string> } => {
      const revealed = { nodes: new Set<string>(), edges: new Set<string>() };

      if (!result) return revealed;

      // Nodes: visible if firstSeen <= currentTime
      result.graph.nodes.forEach((node) => {
        const firstSeenMs = new Date(node.firstSeen).getTime();
        if (firstSeenMs <= currentTime) {
          revealed.nodes.add(node.id);
        }
      });

      // Edges: visible if both endpoints are visible and firstSeen <= currentTime
      result.graph.edges.forEach((edge) => {
        const firstSeenMs = new Date(edge.firstSeen).getTime();
        if (
          firstSeenMs <= currentTime &&
          revealed.nodes.has(edge.source) &&
          revealed.nodes.has(edge.target)
        ) {
          revealed.edges.add(edge.id);
        }
      });

      return revealed;
    },
    [result],
  );

  // Update revealed tracking
  useEffect(() => {
    if (replayTime === null) return;
    const revealed = getRevealedIds(replayTime);
    revealedIdsRef.current = revealed.nodes;
  }, [replayTime, getRevealedIds]);

  return {
    getRevealedIds,
    revealedIdsRef,
    prefersReducedMotion,
  };
}
