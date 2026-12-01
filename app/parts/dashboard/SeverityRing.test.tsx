import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SeverityRing } from "./SeverityRing";

describe("SeverityRing", () => {
  it("should render the ring with correct center total", () => {
    const { container } = render(
      <SeverityRing high={2} medium={1} low={3} total={6} />
    );

    // Find the center text
    const centerText = screen.getByText("6");
    expect(centerText).toBeInTheDocument();
  });

  it("should render legend with correct counts", () => {
    render(<SeverityRing high={2} medium={1} low={3} total={6} />);

    // Check for severity counts in the legend
    expect(screen.getByText("2")).toBeInTheDocument(); // high count
    expect(screen.getByText("1")).toBeInTheDocument(); // medium count
    expect(screen.getByText("3")).toBeInTheDocument(); // low count
  });

  it("should have correct aria-label", () => {
    const { container } = render(
      <SeverityRing high={2} medium={1} low={3} total={6} />
    );

    const imgRole = container.querySelector('[role="img"]');
    expect(imgRole).toHaveAttribute(
      "aria-label",
      "2 high, 1 medium, 3 low findings"
    );
  });

  it("should render SVG with circles for dots", () => {
    const { container } = render(
      <SeverityRing high={2} medium={1} low={3} total={6} />
    );

    const circles = container.querySelectorAll("circle");
    // Should have dots + center circle
    expect(circles.length).toBeGreaterThan(60);
  });
});
