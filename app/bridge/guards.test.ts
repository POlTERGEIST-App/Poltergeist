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
