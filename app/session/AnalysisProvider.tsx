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
import { analyzeFile, loadDemo } from "@/bridge/client";
import { parseAnalysisResult } from "@/bridge/guards";

type Status = "idle" | "loading" | "ready" | "error";

interface AnalysisContextType {
  status: Status;
  result: AnalysisResult | null;
  error: ApiError | null;
  selectedFindingId: string | null;
  highlightedIp: string | null;
  replayTime: number | null;

  runFile: (file: File) => void;
  runDemo: (name: ScenarioName) => void;
  reset: () => void;
  cancel: () => void;
  selectFinding: (id: string | null) => void;
  setHighlightedIp: (ip: string | null) => void;
  setReplayTime: (ms: number | null) => void;
  retry: () => void;

  findingsBySeverity: Finding[];
  selectedFinding: Finding | null;
  timeBounds: { start: number; end: number } | null;
}

export const AnalysisContext = createContext<AnalysisContextType | undefined>(
  undefined,
);

interface LastRequest {
  type: "file" | "demo";
  file?: File;
  scenarioName?: ScenarioName;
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

  const abortControllerRef = useRef<AbortController | null>(null);
  const lastRequestRef = useRef<LastRequest | null>(null);

  const run = useCallback(
    async (type: "file" | "demo", file?: File, name?: ScenarioName) => {
      // Cancel any in-flight request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      setStatus("loading");
      setError(null);
      setReplayTime(null);

      lastRequestRef.current = { type, file, scenarioName: name };

      try {
        let res: AnalysisResult;

        if (type === "file" && file) {
          res = await analyzeFile(file, abortControllerRef.current.signal);
        } else if (type === "demo" && name) {
          res = await loadDemo(name, abortControllerRef.current.signal);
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

  const runFile = useCallback(
    (file: File) => {
      run("file", file);
    },
    [run],
  );

  const runDemo = useCallback(
    (name: ScenarioName) => {
      run("demo", undefined, name);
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
      const { type, file, scenarioName } = lastRequestRef.current;
      if (type === "file" && file) {
        runFile(file);
      } else if (type === "demo" && scenarioName) {
        runDemo(scenarioName);
      }
    }
  }, [runFile, runDemo]);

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

  const value: AnalysisContextType = {
    status,
    result,
    error,
    selectedFindingId,
    highlightedIp,
    replayTime,
    runFile,
    runDemo,
    reset,
    cancel,
    selectFinding: setSelectedFindingId,
    setHighlightedIp,
    setReplayTime,
    retry,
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
