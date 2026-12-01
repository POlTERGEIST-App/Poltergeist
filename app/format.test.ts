import { describe, it, expect } from "vitest";
import {
  formatClock,
  formatClockSeconds,
  formatDate,
  formatRange,
  convertQuotes,
} from "@/format";

describe("format utilities - UTC", () => {
  it("formatClock returns HH:mm format", () => {
    const result = formatClock("2026-11-26T02:28:00Z");
    expect(result).toBe("02:28");
  });

  it("formatClockSeconds returns HH:mm:ss format", () => {
    const result = formatClockSeconds("2026-11-26T02:28:45Z");
    expect(result).toBe("02:28:45");
  });

  it("formatDate returns D MMM YYYY format", () => {
    const result = formatDate("2026-11-26T02:28:00Z");
    expect(result).toBe("26 Nov 2026");
  });

  it("formatRange returns HH:mm – HH:mm UTC format", () => {
    const result = formatRange("2026-11-26T02:28:00Z", "2026-11-26T02:33:00Z");
    expect(result).toBe("02:28 – 02:33 UTC");
  });

  it("formatRange with same times", () => {
    const result = formatRange("2026-11-26T02:28:00Z", "2026-11-26T02:28:00Z");
    expect(result).toBe("02:28 – 02:28 UTC");
  });

  it("convertQuotes handles empty string", () => {
    expect(convertQuotes("")).toBe("");
  });

  it("convertQuotes handles no quotes", () => {
    const text = "No quotes here";
    expect(convertQuotes(text)).toBe(text);
  });

  it("formatClock with different times", () => {
    expect(formatClock("2026-11-26T14:55:00Z")).toBe("14:55");
  });
});
