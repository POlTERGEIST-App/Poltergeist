import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { GraphAnnotation } from "./GraphAnnotation";

describe("GraphAnnotation", () => {
  it("should render SVG group with dot, leader line, and caption", () => {
    const { container } = render(
      <svg>
        <GraphAnnotation
          x={100}
          y={100}
          ip="10.0.0.5"
          rule="PORT_SCAN"
          observed={412}
          threshold={100}
        />
      </svg>,
    );

    const group = container.querySelector('[data-testid="graph-annotation"]');
    expect(group).toBeTruthy();

    // Check for circle (dot)
    const circle = group?.querySelector("circle");
    expect(circle).toBeTruthy();
    expect(circle?.getAttribute("cx")).toBe("100");
    expect(circle?.getAttribute("cy")).toBe("100");
    expect(circle?.getAttribute("fill")).toBe("var(--accent)");

    // Check for line (leader)
    const line = group?.querySelector("line");
    expect(line).toBeTruthy();
    expect(line?.getAttribute("x1")).toBe("100");
    expect(line?.getAttribute("y1")).toBe("100");

    // Check for text (caption)
    const text = group?.querySelector("text");
    expect(text?.textContent).toContain("10.0.0.5");
    expect(text?.textContent).toContain("PORT_SCAN");
    expect(text?.textContent).toContain("412/100");
  });

  it("should calculate leader line angle at 135 degrees (NW direction)", () => {
    const { container } = render(
      <svg>
        <GraphAnnotation
          x={0}
          y={0}
          ip="10.0.0.1"
          rule="BRUTE_FORCE"
          observed={50}
          threshold={10}
        />
      </svg>,
    );

    const line = container.querySelector("line");
    const x2 = parseFloat(line?.getAttribute("x2") ?? "0");
    const y2 = parseFloat(line?.getAttribute("y2") ?? "0");

    // 135 degrees with 44px leader: cos(135°) ≈ -0.707, sin(135°) ≈ 0.707
    // Expected: x ≈ -31, y ≈ 31
    expect(x2).toBeCloseTo(-31, 0);
    expect(y2).toBeCloseTo(31, 0);
  });

  it("should have pointer-events none on group", () => {
    const { container } = render(
      <svg>
        <GraphAnnotation
          x={50}
          y={50}
          ip="10.0.0.2"
          rule="DATA_EXFIL"
          observed={999}
          threshold={500}
        />
      </svg>,
    );

    const group = container.querySelector('[data-testid="graph-annotation"]');
    expect(group?.getAttribute("pointer-events")).toBe("none");
  });

  it("should use accent color for dot, leader, and text", () => {
    const { container } = render(
      <svg>
        <GraphAnnotation
          x={200}
          y={200}
          ip="192.168.1.1"
          rule="ANOMALY"
          observed={1}
          threshold={1}
        />
      </svg>,
    );

    const circle = container.querySelector("circle");
    const line = container.querySelector("line");
    const text = container.querySelector("text");

    expect(circle?.getAttribute("fill")).toBe("var(--accent)");
    expect(line?.getAttribute("stroke")).toBe("var(--accent)");
    // Text should have fill set via style attribute
    const textStyle = text?.getAttribute("style") || "";
    expect(textStyle).toContain("fill");
  });
});
