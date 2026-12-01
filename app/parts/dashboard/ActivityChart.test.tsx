import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ActivityChart } from "./ActivityChart";
import { ActivityBucket } from "@/contract";

describe("ActivityChart", () => {
  beforeEach(() => {
    // Mock ResizeObserver
    Object.defineProperty(window, "ResizeObserver", {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      })),
    });
  });

  const mockData: ActivityBucket[] = [
    { t: "2026-11-26T02:14:00Z", normal: 100, flagged: 10 },
    { t: "2026-11-26T02:15:00Z", normal: 150, flagged: 94 },
    { t: "2026-11-26T02:16:00Z", normal: 120, flagged: 15 },
  ];

  it("should render with role='img' and aria-label", () => {
    const { container } = render(<ActivityChart data={mockData} />);
    const imgRole = container.querySelector('[role="img"]');
    expect(imgRole).toBeInTheDocument();
    expect(imgRole).toHaveAttribute("aria-label");
  });

  it("aria-label should contain peak information", () => {
    const { container } = render(<ActivityChart data={mockData} />);
    const imgRole = container.querySelector('[role="img"]');
    const label = imgRole?.getAttribute("aria-label") || "";
    expect(label).toMatch(/Flagged activity peaks/);
    expect(label).toMatch(/UTC/);
  });

  it("should render visually hidden table for accessibility", () => {
    const { container } = render(<ActivityChart data={mockData} />);
    const table = container.querySelector("table.sr-only");
    expect(table).toBeInTheDocument();
  });

  it("should have accessible table with data rows", () => {
    const { container } = render(<ActivityChart data={mockData} />);
    const rows = container.querySelectorAll("tbody tr");
    expect(rows.length).toBe(mockData.length);
  });

  it("should handle empty data gracefully", () => {
    const { container } = render(<ActivityChart data={[]} />);
    const imgRole = container.querySelector('[role="img"]');
    expect(imgRole).toHaveAttribute("aria-label", "No activity data");
  });
});
