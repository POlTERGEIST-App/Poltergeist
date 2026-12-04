import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FindingsListTab } from "./FindingsListTab";
import { Finding, GraphNode } from "@/contract";

describe("FindingsListTab", () => {
  const mockFindings: Finding[] = [
    {
      id: "f1",
      severity: "high",
      rule: "port_scan",
      ips: ["10.0.0.1", "10.0.0.2"],
      observed: 450,
      threshold: 100,
      narrative: "Suspicious port scanning activity detected.",
      evidence: [
        {
          time: "2024-01-15T10:00:00Z",
          src: "10.0.0.1",
          dst: "192.168.1.1",
          port: 22,
          status: "ok",
        },
      ],
      timeRange: ["2024-01-15T10:00:00Z", "2024-01-15T11:00:00Z"],
      reason: "Port scanning",
      evidenceTotal: 1,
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
      reason: "Brute force",
      evidenceTotal: 0,
    },
  ];

  const mockGraphNodes: GraphNode[] = [
    { id: "10.0.0.1", flagged: true, firstSeen: "2024-01-15T10:00:00Z" },
    { id: "10.0.0.2", flagged: false, firstSeen: "2024-01-15T10:05:00Z" },
    { id: "10.0.0.3", flagged: false, firstSeen: "2024-01-15T11:00:00Z" },
  ];

  it("should render findings table with filtered results", () => {
    render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="all"
        ruleFilter="all"
        showAll={false}
      />,
    );

    // Should show both findings (by label text)
    expect(screen.getByText("Possible port scan")).toBeInTheDocument();
    expect(screen.getByText("Brute-force login attempts")).toBeInTheDocument();
  });

  it("should filter findings by severity", () => {
    const { rerender } = render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="high"
        ruleFilter="all"
        showAll={false}
      />,
    );

    // Only high severity
    expect(screen.getByText("Possible port scan")).toBeInTheDocument();
    expect(
      screen.queryByText("Brute-force login attempts"),
    ).not.toBeInTheDocument();

    // Now filter by medium
    rerender(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="medium"
        ruleFilter="all"
        showAll={false}
      />,
    );

    expect(screen.queryByText("Possible port scan")).not.toBeInTheDocument();
    expect(screen.getByText("Brute-force login attempts")).toBeInTheDocument();
  });

  it("should filter findings by rule", () => {
    render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="all"
        ruleFilter="port_scan"
        showAll={false}
      />,
    );

    expect(screen.getByText("Possible port scan")).toBeInTheDocument();
    expect(
      screen.queryByText("Brute-force login attempts"),
    ).not.toBeInTheDocument();
  });

  it("should show no findings message when filters match nothing", () => {
    render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="high"
        ruleFilter="BRUTE_FORCE"
        showAll={false}
      />,
    );

    expect(
      screen.getByText("No findings match these filters."),
    ).toBeInTheDocument();
    expect(screen.getByText("Clear filters")).toBeInTheDocument();
  });

  it("should render IP list with flagged status", () => {
    render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="all"
        ruleFilter="all"
        showAll={false}
      />,
    );

    // Should show all IPs from graph
    expect(screen.getAllByText("10.0.0.1").length).toBeGreaterThan(0);
    expect(screen.getAllByText("10.0.0.2").length).toBeGreaterThan(0);
    expect(screen.getAllByText("10.0.0.3").length).toBeGreaterThan(0);

    // Check for Flagged status
    const flaggedElements = screen.getAllByText("Flagged");
    expect(flaggedElements.length).toBeGreaterThan(0);
  });

  it("should call onSelectFinding when finding row is clicked", async () => {
    const user = userEvent.setup();
    const onSelectFinding = vi.fn();

    render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={onSelectFinding}
        severityFilter="all"
        ruleFilter="all"
        showAll={false}
      />,
    );

    const portScanRow = screen
      .getByText("Possible port scan")
      .closest("button");
    await user.click(portScanRow!);

    expect(onSelectFinding).toHaveBeenCalledWith("f1");
  });

  it("should highlight selected finding", () => {
    const { rerender } = render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId="f1"
        onSelectFinding={() => {}}
        severityFilter="all"
        ruleFilter="all"
        showAll={false}
      />,
    );

    const portScanRow = screen
      .getByText("Possible port scan")
      .closest("button");
    expect(portScanRow).toHaveClass("bg-glass");
  });

  it("should display observed/threshold values", () => {
    render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="all"
        ruleFilter="all"
        showAll={false}
      />,
    );

    // PORT_SCAN: 450/100
    expect(screen.getByText("450 / 100")).toBeInTheDocument();
    // BRUTE_FORCE: 85/50
    expect(screen.getByText("85 / 50")).toBeInTheDocument();
  });

  it("should display IP count in findings table", () => {
    render(
      <FindingsListTab
        findings={mockFindings}
        graphNodes={mockGraphNodes}
        selectedFindingId={null}
        onSelectFinding={() => {}}
        severityFilter="all"
        ruleFilter="all"
        showAll={false}
      />,
    );

    const ipCountCells = screen.getAllByText("2");
    expect(ipCountCells.length).toBeGreaterThan(0);
    expect(screen.getByText("1")).toBeInTheDocument();
  });
});
