import { render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { AnalysisProvider } from "./AnalysisProvider";
import { useAnalysis } from "@/hooks/useAnalysis";
import { Dashboard } from "@/rooms/Dashboard";

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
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
  Object.defineProperty(window, "ResizeObserver", {
    writable: true,
    value: vi.fn().mockImplementation(() => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    })),
  });
  sessionStorage.clear();
});

function Probe({ scenario }: { scenario: "stellar_demo" | "port_scan" }) {
  const { runDemo } = useAnalysis();
  useEffect(() => {
    runDemo(scenario);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

describe("stellar demo end-to-end (provider → dashboard)", () => {
  it("runs stellar_demo through the provider and shows ACCOUNTS INVOLVED", async () => {
    render(
      <MemoryRouter>
        <AnalysisProvider>
          <Probe scenario="stellar_demo" />
          <Dashboard />
        </AnalysisProvider>
      </MemoryRouter>,
    );

    // mock delay is 2.6s
    await waitFor(
      () => expect(screen.getByText("ACCOUNTS INVOLVED*")).toBeInTheDocument(),
      { timeout: 8000 },
    );
    // Scenario strip shows the stellar network label
    await waitFor(
      () => expect(screen.getByText(/STELLAR · TESTNET\*/i)).toBeInTheDocument(),
      { timeout: 4000 },
    );
  });

  it("runs the log demo (port_scan) and still shows IPS INVOLVED", async () => {
    render(
      <MemoryRouter>
        <AnalysisProvider>
          <Probe scenario="port_scan" />
          <Dashboard />
        </AnalysisProvider>
      </MemoryRouter>,
    );

    await waitFor(
      () => expect(screen.getByText("IPS INVOLVED*")).toBeInTheDocument(),
      { timeout: 8000 },
    );
  });
});
