import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AnalysisProvider } from "@/session/AnalysisProvider";
import { Landing } from "./Landing";
import { describe, it, expect, vi } from "vitest";

// Mock heavy components to avoid canvas/WebGL issues
vi.mock("@/parts/frame/HeroVisual", () => ({ HeroVisual: () => null }));
vi.mock("@/parts/upload/SummoningOverlay", () => ({
  SummoningOverlay: () => null,
}));

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter>
      <AnalysisProvider>{children}</AnalysisProvider>
    </MemoryRouter>
  );
}

describe("Landing - Tab Control", () => {
  it("tab control switches views and sets aria-selected", async () => {
    const user = userEvent.setup();
    render(<Landing />, { wrapper: Wrapper });

    // Initial: Graph tab selected
    const graphTab = screen.getByRole("tab", { name: /graph/i });
    const listTab = screen.getByRole("tab", { name: /list/i });

    expect(graphTab).toHaveAttribute("aria-selected", "true");
    expect(listTab).toHaveAttribute("aria-selected", "false");

    // Click List tab
    await user.click(listTab);

    // After click: List tab selected
    expect(graphTab).toHaveAttribute("aria-selected", "false");
    expect(listTab).toHaveAttribute("aria-selected", "true");
  });

  it("arrow keys move between tabs", async () => {
    const user = userEvent.setup();
    render(<Landing />, { wrapper: Wrapper });

    const graphTab = screen.getByRole("tab", { name: /graph/i });
    const listTab = screen.getByRole("tab", { name: /list/i });

    // Focus Graph tab, press ArrowRight
    await user.click(graphTab);
    await user.keyboard("{ArrowRight}");
    expect(listTab).toHaveAttribute("aria-selected", "true");

    // Focus List tab, press ArrowLeft
    await user.click(listTab);
    await user.keyboard("{ArrowLeft}");
    expect(graphTab).toHaveAttribute("aria-selected", "true");
  });
});
