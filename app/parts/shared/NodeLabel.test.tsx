import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { NodeLabel } from "./NodeLabel";

const STELLAR =
  "GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

describe("NodeLabel", () => {
  it("shows the short form for a Stellar address", () => {
    render(<NodeLabel id={STELLAR} />);
    expect(screen.getByText("GDEM…AAAA")).toBeInTheDocument();
  });

  it("exposes the full address to screen readers and via title", () => {
    render(<NodeLabel id={STELLAR} />);
    expect(screen.getByText(STELLAR, { selector: ".sr-only" })).toBeInTheDocument();
    expect(screen.getByTitle(STELLAR)).toBeInTheDocument();
  });

  it("renders an IP unchanged", () => {
    render(<NodeLabel id="10.0.0.5" />);
    expect(screen.getAllByText("10.0.0.5").length).toBeGreaterThan(0);
  });

  it("shows a copy button for Stellar addresses when showCopy is set", () => {
    render(<NodeLabel id={STELLAR} showCopy />);
    expect(screen.getByRole("button", { name: new RegExp(STELLAR) })).toBeInTheDocument();
  });

  it("never shows a copy button for IPs", () => {
    render(<NodeLabel id="10.0.0.5" showCopy />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
