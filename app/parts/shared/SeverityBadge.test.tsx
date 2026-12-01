import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SeverityBadge } from "./SeverityBadge";

describe("SeverityBadge", () => {
  it("renders HIGH variant with filled disc (circle fill)", () => {
    const { container } = render(<SeverityBadge severity="high" size={24} />);
    const circles = container.querySelectorAll("circle");
    
    // HIGH should have exactly 1 circle with fill and no stroke
    expect(circles).toHaveLength(1);
    expect(circles[0]).toHaveAttribute("fill", "var(--accent)");
  });

  it("renders MED variant with half-filled disc (outline + masked fill)", () => {
    const { container } = render(<SeverityBadge severity="medium" size={24} />);
    const circles = container.querySelectorAll("circle");
    const masks = container.querySelectorAll("mask");

    // MED should have 2 circles and 1 mask
    expect(circles).toHaveLength(2);
    expect(masks).toHaveLength(1);

    // First circle: outline
    expect(circles[0]).toHaveAttribute("fill", "none");
    expect(circles[0]).toHaveAttribute("stroke", "var(--accent)");

    // Second circle: filled with mask
    expect(circles[1]).toHaveAttribute("fill", "var(--accent)");
    expect(circles[1]).toHaveAttribute("mask");
  });

  it("renders LOW variant with hollow ring (outline only)", () => {
    const { container } = render(<SeverityBadge severity="low" size={24} />);
    const circles = container.querySelectorAll("circle");

    // LOW should have exactly 1 circle with stroke and no fill
    expect(circles).toHaveLength(1);
    expect(circles[0]).toHaveAttribute("fill", "none");
    expect(circles[0]).toHaveAttribute("stroke", "var(--accent)");
  });

  it("renders with custom size", () => {
    const { container } = render(<SeverityBadge severity="high" size={48} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("width", "48");
    expect(svg).toHaveAttribute("height", "48");
  });

  it("renders all three variants with different SVG structures", () => {
    const { container: highContainer } = render(
      <SeverityBadge severity="high" />
    );
    const { container: medContainer } = render(<SeverityBadge severity="medium" />);
    const { container: lowContainer } = render(<SeverityBadge severity="low" />);

    const highCircles = highContainer.querySelectorAll("circle").length;
    const medCircles = medContainer.querySelectorAll("circle").length;
    const lowCircles = lowContainer.querySelectorAll("circle").length;

    expect(highCircles).not.toBe(medCircles);
    expect(medCircles).not.toBe(lowCircles);
  });
});
