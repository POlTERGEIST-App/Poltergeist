// @ts-nocheck
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useSummoning } from "./useSummoning";
import * as useAnalysisModule from "./useAnalysis";
import * as useNavigateModule from "react-router-dom";

vi.mock("./useAnalysis", () => ({
  useAnalysis: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: vi.fn(),
}));

describe("useSummoning", () => {
  let mockNavigate: ReturnType<typeof vi.fn>;
  let mockUseAnalysis: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockNavigate = vi.fn();
    mockUseAnalysis = vi.fn();
    // @ts-ignore mock implementation
    vi.mocked(useAnalysisModule.useAnalysis).mockImplementation(
      mockUseAnalysis,
    );
    vi.mocked(useNavigateModule.useNavigate).mockReturnValue(mockNavigate);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("shows overlay when status is loading", () => {
    mockUseAnalysis.mockReturnValue({ status: "loading", error: null });
    const { result } = renderHook(() => useSummoning());
    expect(result.current.shouldShow).toBe(true);
  });

  it("expands on successful analysis", () => {
    mockUseAnalysis.mockReturnValue({ status: "loading", error: null });
    const { result, rerender } = renderHook(() => useSummoning());

    mockUseAnalysis.mockReturnValue({ status: "ready", error: null });
    rerender();

    expect(result.current.shouldExpand).toBe(true);
  });

  it("dismisses overlay immediately on error", () => {
    mockUseAnalysis.mockReturnValue({ status: "loading", error: null });
    const { result, rerender } = renderHook(() => useSummoning());

    mockUseAnalysis.mockReturnValue({
      status: "error",
      error: { code: "INVALID_FILE", message: "Bad file" },
    });
    rerender();

    expect(result.current.shouldShow).toBe(false);
  });

  it("does not navigate on error", () => {
    mockUseAnalysis.mockReturnValue({ status: "loading", error: null });
    renderHook(() => useSummoning());

    mockUseAnalysis.mockReturnValue({
      status: "error",
      error: { code: "SERVER", message: "Error" },
    });
    renderHook(() => useSummoning());

    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
