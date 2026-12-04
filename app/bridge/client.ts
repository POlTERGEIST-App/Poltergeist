import { AnalysisResult, ApiError, ScenarioName } from "@/contract";
import { parseAnalysisResult } from "./guards";
import { isStellarAddress } from "@/format";
import portScanFixture    from "@/echoes/port_scan.json";
import bruteForceFixture  from "@/echoes/brute_force.json";
import dataExfilFixture   from "@/echoes/data_exfiltration.json";
import stellarDemoFixture from "@/echoes/stellar_demo.json";

const USE_MOCKS   = import.meta.env.VITE_USE_MOCKS !== "false";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// ---- fixtures ---------------------------------------------------------------

const FIXTURES: Record<ScenarioName, AnalysisResult> = {
  port_scan:         parseAnalysisResult(portScanFixture    as unknown) as AnalysisResult,
  brute_force:       parseAnalysisResult(bruteForceFixture  as unknown) as AnalysisResult,
  data_exfiltration: parseAnalysisResult(dataExfilFixture   as unknown) as AnalysisResult,
  stellar_account:   parseAnalysisResult(stellarDemoFixture as unknown) as AnalysisResult,
  stellar_demo:      parseAnalysisResult(stellarDemoFixture as unknown) as AnalysisResult,
};

function getFixtureForFile(fileName: string): AnalysisResult {
  const n = fileName.toLowerCase();
  if (n.includes("port") || n.includes("scan"))   return FIXTURES.port_scan;
  if (n.includes("brute"))                         return FIXTURES.brute_force;
  if (n.includes("data") || n.includes("exfil"))  return FIXTURES.data_exfiltration;
  return FIXTURES.port_scan;
}

// ---- error helpers ----------------------------------------------------------

async function extractDetail(res: Response): Promise<string | undefined> {
  const ct = res.headers.get("content-type");
  if (ct?.includes("application/json")) {
    try {
      const body = (await res.json()) as Record<string, unknown>;
      return typeof body.detail === "string" ? body.detail : undefined;
    } catch { /* ignore */ }
  }
  return undefined;
}

function mapHttpError(status: number, detail?: string): never {
  if (status === 422 || status === 404 || status === 400) {
    throw new ApiError("INVALID_INPUT", detail ?? "Server rejected the request", detail);
  }
  if (status === 429 || status === 502 || status === 503 || status === 504) {
    throw new ApiError("UPSTREAM", detail ?? `Upstream error: ${status}`, detail);
  }
  throw new ApiError("SERVER", `Server error: ${status}`, detail);
}

function makeAbortable(outer?: AbortSignal, timeoutMs = 20000) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), timeoutMs);
  outer?.addEventListener("abort", () => controller.abort());
  return { signal: controller.signal, clear: () => clearTimeout(tid) };
}

// ---- analyzeFile ------------------------------------------------------------

export async function analyzeFile(
  file: File,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  const ext = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
  if (![".csv", ".json"].includes(ext)) {
    throw new ApiError("INVALID_FILE", `Unsupported format: ${ext}. Use CSV or JSON.`);
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new ApiError(
      "INVALID_FILE",
      `File too large: ${(file.size / 1024 / 1024).toFixed(1)} MB. Max 10 MB.`,
    );
  }

  if (USE_MOCKS) {
    return new Promise((resolve, reject) => {
      const tid = setTimeout(() => {
        try {
          resolve(parseAnalysisResult({
            ...getFixtureForFile(file.name),
            scenario: "upload",
            fileName: file.name,
            generatedAt: new Date().toISOString(),
          }));
        } catch (e) { reject(e); }
      }, 2600);
      signal?.addEventListener("abort", () => {
        clearTimeout(tid);
        reject(new DOMException("Request aborted", "AbortError"));
      });
    });
  }

  const { signal: sig, clear } = makeAbortable(signal);
  try {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE_URL}/analyze`, { method: "POST", body: form, signal: sig });
    clear();
    if (!res.ok) mapHttpError(res.status, await extractDetail(res));
    return parseAnalysisResult(await res.json());
  } catch (e) {
    clear();
    if (e instanceof ApiError) throw e;
    if (e instanceof DOMException && e.name === "AbortError")
      throw new ApiError("TIMEOUT", "Request timed out after 20 seconds");
    if (e instanceof TypeError)
      throw new ApiError("NETWORK", "Network error. Check your connection.");
    throw new ApiError("SERVER", "Unknown error", String(e));
  }
}

// ---- loadDemo ---------------------------------------------------------------

export async function loadDemo(
  name: ScenarioName,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  if (USE_MOCKS) {
    return new Promise((resolve, reject) => {
      const tid = setTimeout(() => {
        try {
          resolve(parseAnalysisResult({
            ...FIXTURES[name],
            generatedAt: new Date().toISOString(),
          }));
        } catch (e) { reject(e); }
      }, 2600);
      signal?.addEventListener("abort", () => {
        clearTimeout(tid);
        reject(new DOMException("Request aborted", "AbortError"));
      });
    });
  }

  const { signal: sig, clear } = makeAbortable(signal);
  try {
    const res = await fetch(`${API_BASE_URL}/demo/${name}`, { signal: sig });
    clear();
    if (!res.ok) mapHttpError(res.status, await extractDetail(res));
    return parseAnalysisResult(await res.json());
  } catch (e) {
    clear();
    if (e instanceof ApiError) throw e;
    if (e instanceof DOMException && e.name === "AbortError")
      throw new ApiError("TIMEOUT", "Request timed out after 20 seconds");
    if (e instanceof TypeError)
      throw new ApiError("NETWORK", "Network error. Check your connection.");
    throw new ApiError("SERVER", "Unknown error", String(e));
  }
}

// ---- analyzeStellarAccount --------------------------------------------------

export async function analyzeStellarAccount(
  account: string,
  network: "testnet" | "mainnet" = "testnet",
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  // Validate address format client-side before any network call
  if (!isStellarAddress(account)) {
    throw new ApiError(
      "INVALID_INPUT",
      "Enter a valid Stellar account address (starts with G).",
    );
  }

  if (USE_MOCKS) {
    return new Promise((resolve, reject) => {
      const tid = setTimeout(() => {
        try {
          const base = FIXTURES.stellar_demo;
          resolve(parseAnalysisResult({
            ...base,
            generatedAt: new Date().toISOString(),
            source: {
              kind: "stellar",
              network,
              account,
              scannedOperations: base.summary.totalEvents,
              truncated: false,
            },
          }));
        } catch (e) { reject(e); }
      }, 2600);
      signal?.addEventListener("abort", () => {
        clearTimeout(tid);
        reject(new DOMException("Request aborted", "AbortError"));
      });
    });
  }

  const { signal: sig, clear } = makeAbortable(signal, 20000);
  try {
    const res = await fetch(`${API_BASE_URL}/analyze/stellar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ account, network }),
      signal: sig,
    });
    clear();
    if (!res.ok) mapHttpError(res.status, await extractDetail(res));
    return parseAnalysisResult(await res.json());
  } catch (e) {
    clear();
    if (e instanceof ApiError) throw e;
    if (e instanceof DOMException && e.name === "AbortError")
      throw new ApiError("TIMEOUT", "Request timed out after 20 seconds");
    if (e instanceof TypeError)
      throw new ApiError("NETWORK", "Network error. Check your connection.");
    throw new ApiError("SERVER", "Unknown error", String(e));
  }
}
