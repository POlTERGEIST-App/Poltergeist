import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { FindingsList } from "./FindingsList";
import { Finding } from "@/contract";

const mockFinding: Finding = {
  id: "finding_001",
  rule: "port_scan",
  severity: "high",
  ips: ["10.0.0.5", "10.0.0.6"],
  observed: 412,
  threshold: 100,
  timeRange: ["2026-11-26T02:14:00Z", "2026-11-26T02:19:00Z"],
  reason: "Single source contacted 412 unique ports",
  narrative: "Port scan detected",
  evidence: [
    {
      time: "2026-11-26T02:14:00Z",
      src: "10.0.0.5",
      dst: "192.168.1.1",
      port: 22,
      status: "blocked",
    },
  ],
  evidenceTotal: 1,
};

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter>{children}</BrowserRouter>;
}

describe("FindingsList", () => {
  it("should show empty state when no findings", () => {
    render(
      <FindingsList
        findings={[]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByText(/All quiet/i)).toBeInTheDocument();
  });

  it("should render findings list header", () => {
    render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByText(/FINDINGS/i)).toBeInTheDocument();
  });

  it("should render filter buttons", () => {
    render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper },
    );

    // Check that filter buttons are rendered by looking for their text in buttons
    const buttons = screen.getAllByRole("button");
    const allBtn = buttons.find((btn) => btn.textContent?.trim() === "All");
    const highBtn = buttons.find((btn) => btn.textContent?.trim() === "High");
    const medBtn = buttons.find((btn) => btn.textContent?.trim() === "Med");
    const lowBtn = buttons.find((btn) => btn.textContent?.trim() === "Low");

    expect(allBtn).toBeTruthy();
    expect(highBtn).toBeTruthy();
    expect(medBtn).toBeTruthy();
    expect(lowBtn).toBeTruthy();
  });

  it("should filter findings by severity", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper },
    );

    // Initially should show finding
    expect(screen.getByText("Possible port scan")).toBeInTheDocument();

    // Click LOW filter - find by text content
    const buttons = screen.getAllByRole("button");
    const lowBtn = buttons.find((btn) => btn.textContent?.trim() === "Low");
    if (!lowBtn) throw new Error("Low button not found");

    await user.click(lowBtn);

    // Finding should be hidden now
    expect(screen.queryByText("Possible port scan")).not.toBeInTheDocument();
  });

  it("should toggle row expansion", async () => {
    const user = userEvent.setup();
    const findings = [
      mockFinding,
      { ...mockFinding, id: "finding_002", severity: "medium" as const },
    ];
    const { container } = render(
      <FindingsList
        findings={findings}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper },
    );

    // Find second button (which should be collapsed initially)
    const buttons = container.querySelectorAll("button[aria-expanded]");
    const expandBtn = buttons[1] as HTMLButtonElement;
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");

    // Click to expand
    await user.click(expandBtn);

    // Should show expanded content
    expect(screen.getByText(/WHAT/i)).toBeInTheDocument();
    expect(screen.getByText(/WHICH IPS/i)).toBeInTheDocument();
  });

  it("should display observed/threshold", () => {
    render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByText("412 / 100")).toBeInTheDocument();
  });

  it("should expand first finding by default", () => {
    const { container } = render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper },
    );

    // First row should be expanded by default
    const expandBtn = container.querySelector('button[aria-expanded="true"]');
    expect(expandBtn).toBeInTheDocument();

    // Expanded content should be visible
    expect(screen.getByText(/WHAT/i)).toBeInTheDocument();
    expect(screen.getByText(/WHICH IPS/i)).toBeInTheDocument();
    expect(screen.getByText(/WHEN/i)).toBeInTheDocument();
  });
});
