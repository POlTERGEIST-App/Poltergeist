import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { TopBar } from "./TopBar";

function TestWrapper() {
  return (
    <BrowserRouter>
      <TopBar />
      <main>
        <Routes>
          <Route
            path="/"
            element={<div data-testid="page-landing">Landing</div>}
          />
          <Route
            path="/dashboard"
            element={<div data-testid="page-dashboard">Dashboard</div>}
          />
          <Route
            path="/investigate"
            element={<div data-testid="page-investigation">Investigation</div>}
          />
          <Route
            path="/report"
            element={<div data-testid="page-report">Report</div>}
          />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

describe("TopBar Navigation", () => {
  it("should render all nav links", () => {
    render(<TestWrapper />);

    expect(
      screen.getByRole("link", { name: /Workspace/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Investigation/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Report/i })).toBeInTheDocument();
  });

  it("should navigate to dashboard on Workspace link click", async () => {
    const user = userEvent.setup();
    render(<TestWrapper />);

    const workspaceLink = screen.getByRole("link", { name: /Workspace/i });
    await user.click(workspaceLink);

    // The route should change, aria-current should be set
    expect(workspaceLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("page-dashboard")).toBeInTheDocument();
  });

  it("should navigate to investigation on Investigation link click", async () => {
    const user = userEvent.setup();
    render(<TestWrapper />);

    const investigationLink = screen.getByRole("link", {
      name: /Investigation/i,
    });
    await user.click(investigationLink);

    expect(investigationLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("page-investigation")).toBeInTheDocument();
  });

  it("should navigate to report on Report link click", async () => {
    const user = userEvent.setup();
    render(<TestWrapper />);

    const reportLink = screen.getByRole("link", { name: /Report/i });
    await user.click(reportLink);

    expect(reportLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("page-report")).toBeInTheDocument();
  });

  it("should update aria-current when navigating between pages", async () => {
    const user = userEvent.setup();
    render(<TestWrapper />);

    const workspaceLink = screen.getByRole("link", { name: /Workspace/i });
    const investigationLink = screen.getByRole("link", {
      name: /Investigation/i,
    });

    // Navigate to dashboard
    await user.click(workspaceLink);
    expect(workspaceLink).toHaveAttribute("aria-current", "page");
    expect(investigationLink).not.toHaveAttribute("aria-current", "page");

    // Navigate to investigation
    await user.click(investigationLink);
    expect(workspaceLink).not.toHaveAttribute("aria-current", "page");
    expect(investigationLink).toHaveAttribute("aria-current", "page");
  });
});
