import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AnalysisResult,
  ApiError,
  ScenarioName,
  Severity,
  Finding,
} from "@/contract";
import { analyzeFile, loadDemo, analyzeStellarAccount } from "@/bridge/client";
import { parseAnalysisResult } from "@/bridge/guards";

type Status = "idle" | "loading" | "ready" | "error";

export interface ReplayState {
  status: "off" | "playing" | "paused" | "ended";
  speed: 1 | 2 | 4;
  follow: boolean;
}

interface AnalysisContextType {
  status: Status;
  result: AnalysisResult | null;
  error: ApiError | null;
  selectedFindingId: string | null;
  highlightedIp: string | null;
  replayTime: number | null;
  replay: ReplayState;

  runFile: (file: File) => void;
  runDemo: (name: ScenarioName) => void;
  runStellar: (account: string, network?: "testnet" | "mainnet") => void;
  reset: () => void;
  cancel: () => void;
  selectFinding: (id: string | null) => void;
  setHighlightedIp: (ip: string | null) => void;
  setReplayTime: (ms: number | null) => void;
  retry: () => void;

  startReplay: () => void;
  pauseReplay: () => void;
  resumeReplay: () => void;
  seekReplay: (ms: number) => void;
  setReplaySpeed: (speed: 1 | 2 | 4) => void;
  toggleFollow: () => void;
  stopReplay: () => void;

  findingsBySeverity: Finding[];
  selectedFinding: Finding | null;
  timeBounds: { start: number; end: number } | null;
}

export const AnalysisContext = createContext<AnalysisContextType | undefined>(
  undefined,
);

interface LastRequest {
  type: "file" | "demo" | "stellar";
  file?: File;
  scenarioName?: ScenarioName;
  stellarAccount?: string;
  stellarNetwork?: "testnet" | "mainnet";
}

interface AnalysisProviderProps {
  children: ReactNode;
}

export function AnalysisProvider({ children }: AnalysisProviderProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(() => {
    // On init, attempt to restore last result from sessionStorage
    if (typeof window === "undefined") return null;
    try {
      const stored = sessionStorage.getItem("poltergeist:last-result");
      if (stored) {
        const parsed = JSON.parse(stored);
        const validated = parseAnalysisResult(parsed);
        // If validation passes, restore it
        return validated;
      }
    } catch {
      // Silently ignore invalid/missing data
    }
    return null;
  });
  const [error, setError] = useState<ApiError | null>(null);
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(
    null,
  );
  const [highlightedIp, setHighlightedIp] = useState<string | null>(null);
  const [replayTime, setReplayTime] = useState<number | null>(null);
  const [replay, setReplay] = useState<ReplayState>({
    status: "off",
    speed: 1,
    follow: true,
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const lastRequestRef = useRef<LastRequest | null>(null);

  const run = useCallback(
    async (
      type: "file" | "demo" | "stellar",
      file?: File,
      name?: ScenarioName,
      stellarAccount?: string,
      stellarNetwork?: "testnet" | "mainnet",
    ) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      setStatus("loading");
      setError(null);
      setReplayTime(null);
      setReplay({ status: "off", speed: 1, follow: true });

      lastRequestRef.current = { type, file, scenarioName: name, stellarAccount, stellarNetwork };

      try {
        let res: AnalysisResult;

        if (type === "file" && file) {
          res = await analyzeFile(file, abortControllerRef.current.signal);
        } else if (type === "demo" && name) {
          res = await loadDemo(name, abortControllerRef.current.signal);
        } else if (type === "stellar" && stellarAccount) {
          res = await analyzeStellarAccount(
            stellarAccount,
            stellarNetwork ?? "testnet",
            abortControllerRef.current.signal,
          );
        } else {
          throw new Error("Invalid request");
        }

        setResult(res);
        setStatus("ready");

        // Save to sessionStorage for page refresh resilience
        try {
          sessionStorage.setItem(
            "poltergeist:last-result",
            JSON.stringify(res),
          );
        } catch {
          // Silently ignore if sessionStorage is full or unavailable
        }

        // Default to highest-severity finding
        if (res.findings.length > 0) {
          const severityOrder: Record<Severity, number> = {
            high: 0,
            medium: 1,
            low: 2,
          };
          const topFinding = res.findings.reduce((prev, curr) =>
            severityOrder[curr.severity] < severityOrder[prev.severity]
              ? curr
              : prev,
          );
          setSelectedFindingId(topFinding.id);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          // Request was aborted, do not set error
          return;
        }

        const apiErr =
          err instanceof ApiError ? err : new ApiError("SERVER", String(err));
        setError(apiErr);
        setStatus("error");
      }
    },
    [],
  );

  const runFile = useCallback((file: File) => { run("file", file); }, [run]);
  const runDemo = useCallback((name: ScenarioName) => { run("demo", undefined, name); }, [run]);
  const runStellar = useCallback(
    (account: string, network: "testnet" | "mainnet" = "testnet") => {
      run("stellar", undefined, undefined, account, network);
    },
    [run],
  );

  const reset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setStatus("idle");
    setResult(null);
    setError(null);
    setSelectedFindingId(null);
    setReplayTime(null);
    setReplay({ status: "off", speed: 1, follow: true });
    lastRequestRef.current = null;
  }, []);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setStatus("idle");
    setError(null);
  }, []);

  const retry = useCallback(() => {
    if (lastRequestRef.current) {
      const { type, file, scenarioName, stellarAccount, stellarNetwork } = lastRequestRef.current;
      if (type === "file" && file) runFile(file);
      else if (type === "demo" && scenarioName) runDemo(scenarioName);
      else if (type === "stellar" && stellarAccount) runStellar(stellarAccount, stellarNetwork);
    }
  }, [runFile, runDemo, runStellar]);

  // Cancel on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Derived state
  const findingsBySeverity: Finding[] = result
    ? [...result.findings].sort((a, b) => {
        const severityOrder: Record<Severity, number> = {
          high: 0,
          medium: 1,
          low: 2,
        };
        return severityOrder[a.severity] - severityOrder[b.severity];
      })
    : [];

  const selectedFinding =
    result?.findings.find((f) => f.id === selectedFindingId) || null;

  const timeBounds = result
    ? {
        start: new Date(result.summary.startTime).getTime(),
        end: new Date(result.summary.endTime).getTime(),
      }
    : null;

  // Detect replay reaching the end
  useEffect(() => {
    if (
      replay.status === "playing" &&
      replayTime !== null &&
      timeBounds &&
      replayTime >= timeBounds.end
    ) {
      setReplay((prev) => ({ ...prev, status: "ended" }));
    }
  }, [replay.status, replayTime, timeBounds]);

  // Replay actions
  const startReplay = useCallback(() => {
    if (!timeBounds) return;
    setReplay((prev) => ({ ...prev, status: "playing" }));
    setReplayTime(timeBounds.start);
  }, [timeBounds]);

  const pauseReplay = useCallback(() => {
    setReplay((prev) => ({ ...prev, status: "paused" }));
  }, []);

  const resumeReplay = useCallback(() => {
    setReplay((prev) => ({
      ...prev,
      status:
        prev.status === "ended"
          ? "playing"
          : prev.status === "paused"
            ? "playing"
            : prev.status,
    }));
  }, []);

  const seekReplay = useCallback(
    (ms: number) => {
      if (!timeBounds) return;
      const clamped = Math.max(timeBounds.start, Math.min(ms, timeBounds.end));
      setReplayTime(clamped);
      if (replay.status === "off") {
        setReplay((prev) => ({ ...prev, status: "paused" }));
      }
    },
    [timeBounds, replay.status],
  );

  const setReplaySpeed = useCallback((speed: 1 | 2 | 4) => {
    setReplay((prev) => ({ ...prev, speed }));
  }, []);

  const toggleFollow = useCallback(() => {
    setReplay((prev) => ({ ...prev, follow: !prev.follow }));
  }, []);

  const stopReplay = useCallback(() => {
    setReplay({ status: "off", speed: 1, follow: true });
    setReplayTime(null);
  }, []);

  const value: AnalysisContextType = {
    status,
    result,
    error,
    selectedFindingId,
    highlightedIp,
    replayTime,
    replay,
    runFile,
    runDemo,
    runStellar,
    reset,
    cancel,
    selectFinding: setSelectedFindingId,
    setHighlightedIp,
    setReplayTime,
    retry,
    startReplay,
    pauseReplay,
    resumeReplay,
    seekReplay,
    setReplaySpeed,
    toggleFollow,
    stopReplay,
    findingsBySeverity,
    selectedFinding,
    timeBounds,
  };

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
}
