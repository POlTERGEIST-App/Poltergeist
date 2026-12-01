import { AnalysisResult, ApiError, ScenarioName } from "@/contract";
import { parseAnalysisResult } from "./guards";
import portScanFixture from "@/echoes/port_scan.json";
import brutForceFixture from "@/echoes/brute_force.json";
import dataExfilFixture from "@/echoes/data_exfiltration.json";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const FIXTURES: Record<ScenarioName, AnalysisResult> = {
  port_scan: parseAnalysisResult(portScanFixture as unknown) as AnalysisResult,
  brute_force: parseAnalysisResult(
    brutForceFixture as unknown,
  ) as AnalysisResult,
  data_exfiltration: parseAnalysisResult(
    dataExfilFixture as unknown,
  ) as AnalysisResult,
};

function getFixtureForFile(fileName: string): AnalysisResult {
  const lowerName = fileName.toLowerCase();
  if (lowerName.includes("port") || lowerName.includes("scan")) {
    return FIXTURES.port_scan;
  }
  if (lowerName.includes("brute")) {
    return FIXTURES.brute_force;
  }
  if (lowerName.includes("data") || lowerName.includes("exfil")) {
    return FIXTURES.data_exfiltration;
  }
  return FIXTURES.port_scan;
}

export async function analyzeFile(
  file: File,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  // Validate file
  const validExtensions = [".csv", ".json"];
  const fileExt = "." + file.name.split(".").pop()?.toLowerCase();

  if (!validExtensions.includes(fileExt)) {
    throw new ApiError(
      "INVALID_FILE",
      `Unsupported file format: ${fileExt}. Supported formats: CSV, JSON.`,
    );
  }

  const maxSize = 10 * 1024 * 1024; // 10 MB
  if (file.size > maxSize) {
    throw new ApiError(
      "INVALID_FILE",
      `File too large: ${(file.size / 1024 / 1024).toFixed(1)} MB. Maximum size: 10 MB.`,
    );
  }

  if (USE_MOCKS) {
    // Mock mode: simulate delay and return fixture
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        try {
          const fixture = getFixtureForFile(file.name);
          const result: AnalysisResult = {
            ...fixture,
            scenario: "upload",
            fileName: file.name,
            generatedAt: new Date().toISOString(),
          };
          resolve(parseAnalysisResult(result));
        } catch (error) {
          reject(error);
        }
      }, 2600);

      signal?.addEventListener("abort", () => {
        clearTimeout(timeoutId);
        reject(new DOMException("Request aborted", "AbortError"));
      });
    });
  } else {
    // Real mode: POST to backend
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    if (signal) {
      signal.addEventListener("abort", () => controller.abort());
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_BASE_URL}/analyze`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        let detail: string | undefined;

        if (contentType?.includes("application/json")) {
          try {
            const errorBody = (await response.json()) as Record<
              string,
              unknown
            >;
            detail =
              typeof errorBody.detail === "string"
                ? errorBody.detail
                : undefined;
          } catch {
            // ignore parse error
          }
        }

        if (response.status >= 400 && response.status < 500) {
          throw new ApiError(
            "INVALID_FILE",
            "Server rejected the file",
            detail,
          );
        }

        throw new ApiError(
          "SERVER",
          `Server error: ${response.status}`,
          detail,
        );
      }

      const data = await response.json();
      return parseAnalysisResult(data);
    } catch (error) {
      clearTimeout(timeout);

      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw new ApiError("TIMEOUT", "Request timed out after 20 seconds");
      }

      if (error instanceof TypeError) {
        throw new ApiError("NETWORK", "Network error or CORS issue");
      }

      throw new ApiError("SERVER", "Unknown error", String(error));
    }
  }
}

export async function loadDemo(
  name: ScenarioName,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  if (USE_MOCKS) {
    // Mock mode: simulate delay and return fixture
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        try {
          const fixture = FIXTURES[name];
          const result: AnalysisResult = {
            ...fixture,
            generatedAt: new Date().toISOString(),
          };
          resolve(parseAnalysisResult(result));
        } catch (error) {
          reject(error);
        }
      }, 2600);

      signal?.addEventListener("abort", () => {
        clearTimeout(timeoutId);
        reject(new DOMException("Request aborted", "AbortError"));
      });
    });
  } else {
    // Real mode: GET from backend
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    if (signal) {
      signal.addEventListener("abort", () => controller.abort());
    }

    try {
      const response = await fetch(`${API_BASE_URL}/demo/${name}`, {
        method: "GET",
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        let detail: string | undefined;

        if (contentType?.includes("application/json")) {
          try {
            const errorBody = (await response.json()) as Record<
              string,
              unknown
            >;
            detail =
              typeof errorBody.detail === "string"
                ? errorBody.detail
                : undefined;
          } catch {
            // ignore parse error
          }
        }

        throw new ApiError(
          "SERVER",
          `Server error: ${response.status}`,
          detail,
        );
      }

      const data = await response.json();
      return parseAnalysisResult(data);
    } catch (error) {
      clearTimeout(timeout);

      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw new ApiError("TIMEOUT", "Request timed out after 20 seconds");
      }

      if (error instanceof TypeError) {
        throw new ApiError("NETWORK", "Network error or CORS issue");
      }

      throw new ApiError("SERVER", "Unknown error", String(error));
    }
  }
}
