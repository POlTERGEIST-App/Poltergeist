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
      { wrapper: Wrapper }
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
      { wrapper: Wrapper }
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
      { wrapper: Wrapper }
    );

    expect(screen.getByRole("button", { name: /All/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /High/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Med/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Low/i })).toBeInTheDocument();
  });

  it("should filter findings by severity", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper }
    );

    // Initially should show finding
    expect(screen.getByText("Possible port scan")).toBeInTheDocument();

    // Click LOW filter
    const lowBtn = screen.getByRole("button", { name: /Low/i });
    await user.click(lowBtn);

    // Finding should be hidden now
    expect(screen.queryByText("Possible port scan")).not.toBeInTheDocument();
  });

  it("should toggle row expansion", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper }
    );

    // Find expand button (ChevronDown icon button)
    const expandBtn = container.querySelector(
      'button[aria-expanded="false"]'
    ) as HTMLButtonElement;
    expect(expandBtn).toBeInTheDocument();

    // Click to expand
    await user.click(expandBtn);

    // Should show expanded content
    expect(screen.getByText(/WHAT/i)).toBeInTheDocument();
    expect(screen.getByText(/WHICH IPS/i)).toBeInTheDocument();
  });

  it("should call onSelectFinding when Open button clicked", async () => {
    const user = userEvent.setup();
    const onSelectFinding = vi.fn();

    render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={onSelectFinding}
      />,
      { wrapper: Wrapper }
    );

    const openBtn = screen.getByRole("button", { name: /Open/i });
    await user.click(openBtn);

    expect(onSelectFinding).toHaveBeenCalledWith("finding_001");
  });

  it("should display IPs with truncation", () => {
    const findingWithManyIps = {
      ...mockFinding,
      ips: ["10.0.0.1", "10.0.0.2", "10.0.0.3", "10.0.0.4"],
    };

    render(
      <FindingsList
        findings={[findingWithManyIps]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper }
    );

    expect(screen.getByText(/10\.0\.0\.1.*10\.0\.0\.2.*\+2/)).toBeInTheDocument();
  });

  it("should display observed/threshold", () => {
    render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper }
    );

    expect(screen.getByText("412 / 100")).toBeInTheDocument();
  });

  it("should have proper aria attributes on expand button", () => {
    const { container } = render(
      <FindingsList
        findings={[mockFinding]}
        selectedFindingId={null}
        onSelectFinding={vi.fn()}
      />,
      { wrapper: Wrapper }
    );

    const expandBtn = container.querySelector('button[aria-expanded]');
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");
  });
});
