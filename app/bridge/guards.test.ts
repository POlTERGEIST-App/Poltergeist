import { describe, it, expect, beforeEach } from "vitest";
import { parseAnalysisResult } from "@/bridge/guards";
import { ApiError } from "@/contract";
import portScanFixture from "@/echoes/port_scan.json";
import brutForceFixture from "@/echoes/brute_force.json";
import dataExfilFixture from "@/echoes/data_exfiltration.json";

describe("parseAnalysisResult", () => {
  it("accepts port_scan fixture", () => {
    const result = parseAnalysisResult(portScanFixture);
    expect(result.scenario).toBe("port_scan");
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("accepts brute_force fixture", () => {
    const result = parseAnalysisResult(brutForceFixture);
    expect(result.scenario).toBe("brute_force");
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("accepts data_exfiltration fixture", () => {
    const result = parseAnalysisResult(dataExfilFixture);
    expect(result.scenario).toBe("data_exfiltration");
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("rejects an edge with an unknown node", () => {
    const invalid = {
      ...portScanFixture,
      graph: {
        ...portScanFixture.graph,
        edges: [
          {
            id: "edge_bad",
            source: "10.0.0.5",
            target: "192.168.999.999", // non-existent node
            count: 10,
            flagged: false,
            firstSeen: "2026-11-26T02:14:00Z",
          },
        ],
      },
    };

    expect(() => parseAnalysisResult(invalid)).toThrow();
  });

  it("rejects an invalid severity", () => {
    const invalid = {
      ...portScanFixture,
      findings: [
        {
          ...portScanFixture.findings[0],
          severity: "invalid", // not high|medium|low
        },
      ],
    };

    expect(() => parseAnalysisResult(invalid)).toThrow();
  });

  it("rejects non-ISO8601 timestamps", () => {
    const invalid = {
      ...portScanFixture,
      generatedAt: "not-a-date",
    };

    expect(() => parseAnalysisResult(invalid)).toThrow();
  });
});

import stellarDemoFixtureJson from "@/echoes/stellar_demo.json";

const stellarDemoFixture = stellarDemoFixtureJson as unknown as Record<string, unknown>;

function thrownDetail(fn: () => unknown): string {
  try {
    fn();
  } catch (e) {
    if (e instanceof ApiError) return e.detail ?? e.message;
    return String(e);
  }
  return "";
}

describe("parseAnalysisResult — Stellar", () => {
  it("accepts stellar_demo fixture", () => {
    const result = parseAnalysisResult(stellarDemoFixture);
    expect(result.scenario).toBe("stellar_demo");
    if (result.source?.kind !== "stellar") {
      throw new Error("expected stellar source");
    }
    expect(result.source.network).toBe("testnet");
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("accepts stellar rule ids (dusting, payment_burst, round_trip)", () => {
    const result = parseAnalysisResult(stellarDemoFixture);
    const rules = result.findings.map((f) => f.rule);
    expect(rules).toContain("dusting");
    expect(rules).toContain("payment_burst");
    expect(rules).toContain("round_trip");
  });

  it("rejects an unknown rule id", () => {
    const findings = stellarDemoFixture.findings as Record<string, unknown>[];
    const invalid = {
      ...stellarDemoFixture,
      findings: [{ ...findings[0], rule: "totally_unknown_rule" }],
    };

    const detail = thrownDetail(() => parseAnalysisResult(invalid));
    expect(detail).toContain("not a valid RuleId");
  });

  it("rejects an invalid source.network", () => {
    const source = stellarDemoFixture.source as Record<string, unknown>;
    const invalid = {
      ...stellarDemoFixture,
      source: { ...source, network: "devnet" },
    };

    const detail = thrownDetail(() => parseAnalysisResult(invalid));
    expect(detail).toContain("source.network");
  });

  it("accepts stellar evidence rows without port", () => {
    const result = parseAnalysisResult(stellarDemoFixture);
    for (const finding of result.findings) {
      for (const row of finding.evidence) {
        expect(row.port).toBeUndefined();
        expect(row.action).toBeDefined();
        expect(row.amount).toBeDefined();
      }
    }
  });

  it("rejects an edge that references a missing node (stellar fixture)", () => {
    const graph = stellarDemoFixture.graph as {
      nodes: Record<string, unknown>[];
      edges: Record<string, unknown>[];
    };
    const invalid = {
      ...stellarDemoFixture,
      graph: {
        nodes: graph.nodes,
        edges: [
          { ...graph.edges[0], target: "GDEMOZZZZMISSINGMISSINGMISSINGMISSINGMISSINGMISSINGMISSING" },
        ],
      },
    };

    const detail = thrownDetail(() => parseAnalysisResult(invalid));
    expect(detail).toContain("target must reference an existing node");
  });
});

