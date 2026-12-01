import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { Wordmark } from "./Wordmark";

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter>{children}</BrowserRouter>;
}

describe("Wordmark Focus", () => {
  beforeEach(() => {
    // Mock window.matchMedia for scrollToId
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
  });

  it("should be focusable via keyboard Tab", async () => {
    const user = userEvent.setup();
    render(<Wordmark asLink={true} />, { wrapper: Wrapper });

    const link = screen.getByRole("link");

    // Initially not focused
    expect(link).not.toHaveFocus();

    // Tab to focus the link
    await user.tab();

    // After keyboard tab, link should have focus
    expect(link).toHaveFocus();
  });

  it("should have proper aria attributes", () => {
    render(<Wordmark asLink={true} />, { wrapper: Wrapper });

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("aria-label", "Poltergeist, go to home page");
  });

  it("should have href to home page", () => {
    render(<Wordmark asLink={true} />, { wrapper: Wrapper });

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/");
  });

  it("should render non-linked wordmark when asLink is false", () => {
    render(<Wordmark asLink={false} />, { wrapper: Wrapper });

    const links = screen.queryAllByRole("link");
    expect(links).toHaveLength(0);
  });
});
