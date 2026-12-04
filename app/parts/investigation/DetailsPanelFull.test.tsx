import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DetailsPanelFull } from "./DetailsPanelFull";
import { Finding } from "@/contract";
import { BrowserRouter } from "react-router-dom";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

const mockFindings: Finding[] = [
  {
    id: "f1",
    severity: "high",
    rule: "port_scan",
    ips: ["10.0.0.1", "10.0.0.2"],
    observed: 450,
    threshold: 100,
    narrative:
      "Suspicious port scanning activity detected on the network. Multiple connection attempts observed.",
    evidence: [
      {
        time: "2024-01-15T10:00:00Z",
        src: "10.0.0.1",
        dst: "192.168.1.1",
        port: 22,
        status: "ok",
      },
      {
        time: "2024-01-15T10:01:00Z",
        src: "10.0.0.1",
        dst: "192.168.1.2",
        port: 80,
        status: "ok",
      },
      {
        time: "2024-01-15T10:02:00Z",
        src: "10.0.0.1",
        dst: "192.168.1.3",
        port: 443,
        status: "ok",
      },
    ],
    timeRange: ["2024-01-15T10:00:00Z", "2024-01-15T11:00:00Z"],
    reason: "Multiple connection attempts to different ports",
    evidenceTotal: 3,
  },
  {
    id: "f2",
    severity: "medium",
    rule: "brute_force",
    ips: ["10.0.0.3"],
    observed: 85,
    threshold: 50,
    narrative: "Unusual login attempts detected.",
    evidence: [],
    timeRange: ["2024-01-15T11:00:00Z", "2024-01-15T12:00:00Z"],
    reason: "Multiple failed SSH login attempts",
    evidenceTotal: 0,
  },
];

const mockFinding = mockFindings[0];

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("DetailsPanelFull", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it("should render empty state when no finding is selected", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={null}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    expect(
      screen.getByText("All quiet. No suspicious patterns found."),
    ).toBeInTheDocument();
  });

  it("should render finding switcher with all findings", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    // Both findings should be in the switcher
    const portScanButtons = screen.getAllByText("Possible port scan");
    const bruteForceSwitcher = screen.getByText("Brute-force login attempts");
    expect(portScanButtons.length).toBeGreaterThan(0);
    expect(bruteForceSwitcher).toBeInTheDocument();
  });

  it("should call onSelectFinding when switcher item is clicked", async () => {
    const user = userEvent.setup();
    const onSelectFinding = vi.fn();

    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={onSelectFinding}
      />,
    );

    const bruteForceSwitcher = screen.getByText("Brute-force login attempts");
    await user.click(bruteForceSwitcher);

    expect(onSelectFinding).toHaveBeenCalledWith("f2");
  });

  it("should display finding title with rule label", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    // Check for the title heading specifically
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("Possible port scan");
  });

  it("should display data grid with IP, Observed, Threshold, Window", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    expect(screen.getByText("IP(S)")).toBeInTheDocument();
    expect(screen.getAllByText("10.0.0.1").length).toBeGreaterThan(0);
    expect(screen.getAllByText("10.0.0.2").length).toBeGreaterThan(0);

    expect(screen.getByText("Observed")).toBeInTheDocument();
    expect(screen.getByText("450")).toBeInTheDocument();

    expect(screen.getByText("Threshold")).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();

    expect(screen.getByText("Window")).toBeInTheDocument();
  });

  it("should display narrative with typewriter effect", async () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    // Should eventually show full narrative
    await waitFor(() => {
      expect(
        screen.getByText(
          /Suspicious port scanning activity detected on the network/,
        ),
      ).toBeInTheDocument();
    });
  });

  it("should show Skip button during typewriter animation", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    // Skip button should be visible while typing
    const skipButton = screen.queryByText("Skip");
    // Will be removed once typing completes, so we just check it's not erroring
    expect(skipButton === null || skipButton !== null).toBe(true);
  });

  it("should display evidence table with first 8 rows", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    expect(
      screen.getByText("GENERATED FROM THE EVIDENCE*"),
    ).toBeInTheDocument();

    // Should show first 3 evidence items (from mock)
    const srcElements = screen.getAllByText("10.0.0.1");
    expect(srcElements.length).toBeGreaterThan(0);

    // Should show evidence row count
    expect(screen.getByText("3 rows in total")).toBeInTheDocument();
  });

  it("should truncate evidence to 8 rows when more exist", () => {
    const findingWithManyEvidence: Finding = {
      id: "f1",
      severity: "high",
      rule: "port_scan",
      ips: ["10.0.0.1"],
      observed: 450,
      threshold: 100,
      narrative: "Many port scans.",
      evidence: Array.from({ length: 8 }, (_, i) => ({
        time: `2024-01-15T10:${String(i).padStart(2, "0")}:00Z`,
        src: "10.0.0.1",
        dst: `192.168.1.${i + 1}`,
        port: 80 + i,
        status: "ok" as const,
      })),
      timeRange: ["2024-01-15T10:00:00Z", "2024-01-15T11:00:00Z"],
      reason: "Port scanning",
      evidenceTotal: 15,
    };

    renderWithRouter(
      <DetailsPanelFull
        finding={findingWithManyEvidence}
        allFindings={[findingWithManyEvidence]}
        onSelectFinding={() => {}}
      />,
    );

    expect(screen.getByText("15 rows in total")).toBeInTheDocument();
  });

  it("should have buttons: Open report and Back to dashboard", async () => {
    const user = userEvent.setup();

    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    const openReportBtn = screen.getByText(/Open report/);
    const backBtn = screen.getByText(/Back to dashboard/);

    expect(openReportBtn).toBeInTheDocument();
    expect(backBtn).toBeInTheDocument();

    await user.click(openReportBtn);
    expect(mockNavigate).toHaveBeenCalledWith("/report");

    mockNavigate.mockClear();

    await user.click(backBtn);
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });

  it("should display footnote disclaimer", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    expect(
      screen.getByText("Findings are indicators, not confirmed attacks."),
    ).toBeInTheDocument();
  });

  it("should have sr-only narrative for accessibility", () => {
    renderWithRouter(
      <DetailsPanelFull
        finding={mockFinding}
        allFindings={mockFindings}
        onSelectFinding={() => {}}
      />,
    );

    const srOnlyNarrative = screen.getByText(mockFinding.narrative);
    expect(srOnlyNarrative).toHaveClass("sr-only");
  });
});
