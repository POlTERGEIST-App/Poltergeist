import { describe, it, expect } from "vitest";
import { analyzeFile } from "@/bridge/client";
import { ApiError } from "@/bridge/guards";

describe("analyzeFile - file validation", () => {
  it("rejects PDF files", async () => {
    const file = new File(["content"], "test.pdf", { type: "application/pdf" });

    try {
      await analyzeFile(file);
      expect.fail("Should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).code).toBe("INVALID_FILE");
    }
  });

  it("rejects files over 10MB", async () => {
    const largeContent = new Uint8Array(11 * 1024 * 1024); // 11 MB
    const file = new File([largeContent], "large.csv", { type: "text/csv" });

    try {
      await analyzeFile(file);
      expect.fail("Should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).code).toBe("INVALID_FILE");
      expect((err as ApiError).message).toContain("too large");
    }
  });

  it("accepts valid CSV files and resolves with fixture", async () => {
    const file = new File(
      ["timestamp,src_ip\n2026-11-26T02:14:00Z,10.0.0.5"],
      "test.csv",
      {
        type: "text/csv",
      },
    );

    const result = await analyzeFile(file);
    expect(result).toBeDefined();
    expect(result.scenario).toBe("upload");
    expect(result.fileName).toBe("test.csv");
  });

  it("accepts valid JSON files and resolves with fixture", async () => {
    const file = new File(["[]"], "test.json", { type: "application/json" });

    const result = await analyzeFile(file);
    expect(result).toBeDefined();
    expect(result.scenario).toBe("upload");
  });
});

describe("loadDemo", () => {
  it("loads port_scan demo and returns valid AnalysisResult", async () => {
    const { loadDemo } = await import("@/bridge/client");
    const result = await loadDemo("port_scan");

    expect(result).toBeDefined();
    expect(result.scenario).toBe("port_scan");
    expect(result.summary).toBeDefined();
    expect(result.findings).toBeDefined();
    expect(result.findings.length).toBeGreaterThan(0);
    expect(result.activity).toBeDefined();
  });

  it("loads brute_force demo", async () => {
    const { loadDemo } = await import("@/bridge/client");
    const result = await loadDemo("brute_force");

    expect(result.scenario).toBe("brute_force");
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("loads data_exfiltration demo", async () => {
    const { loadDemo } = await import("@/bridge/client");
    const result = await loadDemo("data_exfiltration");

    expect(result.scenario).toBe("data_exfiltration");
    expect(result.findings.length).toBeGreaterThan(0);
  });
});
