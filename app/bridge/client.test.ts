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

import { analyzeStellarAccount, loadDemo } from "@/bridge/client";

const GOOD_ADDRESS =
  "GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

describe("analyzeStellarAccount (mock mode)", () => {
  it("rejects a bad address with INVALID_INPUT before any request", async () => {
    try {
      await analyzeStellarAccount("not-an-address");
      expect.fail("Should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).code).toBe("INVALID_INPUT");
      expect((err as ApiError).message).toContain("valid Stellar account");
    }
  });

  it("rejects an IP-shaped string", async () => {
    try {
      await analyzeStellarAccount("10.0.0.5");
      expect.fail("Should have thrown");
    } catch (err) {
      expect((err as ApiError).code).toBe("INVALID_INPUT");
    }
  });

  it("accepts a valid address and returns the stellar demo result", async () => {
    const result = await analyzeStellarAccount(GOOD_ADDRESS, "testnet");
    expect(result).toBeDefined();
    if (result.source?.kind !== "stellar") {
      throw new Error("expected stellar source");
    }
    expect(result.source.account).toBe(GOOD_ADDRESS);
    expect(result.source.network).toBe("testnet");
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("uses the entered account in the returned source", async () => {
    const other =
      "GDEMOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB";
    const result = await analyzeStellarAccount(other, "mainnet");
    if (result.source?.kind !== "stellar") {
      throw new Error("expected stellar source");
    }
    expect(result.source.account).toBe(other);
    expect(result.source.network).toBe("mainnet");
  });
});

describe("loadDemo — stellar", () => {
  it("loads stellar_demo and returns a valid AnalysisResult", async () => {
    const result = await loadDemo("stellar_demo");
    expect(result.scenario).toBe("stellar_demo");
    expect(result.source?.kind).toBe("stellar");
    expect(result.findings.length).toBeGreaterThan(0);
  });
});
