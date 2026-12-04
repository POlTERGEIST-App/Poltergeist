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

import { isStellarAddress, formatAddress } from "@/format";

const VALID_TESTNET =
  "GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const VALID2 =
  "G" + "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".repeat(2).slice(0, 55);

describe("isStellarAddress", () => {
  it("accepts a 56-char G address", () => {
    expect(isStellarAddress(VALID2)).toBe(true);
  });

  it("accepts a synthetic GDEMO address", () => {
    expect(isStellarAddress(VALID_TESTNET)).toBe(true);
  });

  it("accepts an M address (muxed, 69 chars)", () => {
    const m = "M" + "A".repeat(68);
    expect(isStellarAddress(m)).toBe(true);
  });

  it("rejects an IPv4 address", () => {
    expect(isStellarAddress("10.0.0.5")).toBe(false);
  });

  it("rejects lowercase input", () => {
    expect(isStellarAddress("g" + VALID2.slice(1).toLowerCase())).toBe(false);
  });

  it("rejects invalid base32 characters", () => {
    expect(isStellarAddress("G" + "0".repeat(55))).toBe(false);
  });

  it("rejects too-short strings", () => {
    expect(isStellarAddress("GABC")).toBe(false);
  });

  it("rejects the empty string", () => {
    expect(isStellarAddress("")).toBe(false);
  });
});

describe("formatAddress", () => {
  it("shortens a Stellar address to first 4 + last 4", () => {
    expect(formatAddress(VALID2)).toBe(
      "GABC" + "…" + VALID2.slice(-4),
    );
  });

  it("shortens the synthetic demo address", () => {
    expect(formatAddress(VALID_TESTNET)).toBe("GDEM…AAAA");
  });

  it("passes an IP through unchanged", () => {
    expect(formatAddress("10.0.0.5")).toBe("10.0.0.5");
  });

  it("passes short non-address strings through unchanged", () => {
    expect(formatAddress("hello")).toBe("hello");
  });
});
