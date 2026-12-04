import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { StellarAccountInput } from "./StellarAccountInput";
import { AnalysisProvider } from "@/session/AnalysisProvider";

const VALID_ADDRESS = "GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

function Wrapper({ children }: { children: React.ReactNode }) {
  return <AnalysisProvider>{children}</AnalysisProvider>;
}

describe("StellarAccountInput", () => {
  it("renders with Stellar icon and placeholder", () => {
    render(<StellarAccountInput />, { wrapper: Wrapper });
    expect(screen.getByText("Stellar account")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/GXXXXX/i)).toBeInTheDocument();
  });

  it("shows testnet radio selected by default", () => {
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const testnet = screen.getByLabelText("Testnet") as HTMLInputElement;
    const mainnet = screen.getByLabelText("Mainnet") as HTMLInputElement;
    expect(testnet.checked).toBe(true);
    expect(mainnet.checked).toBe(false);
  });

  it("allows network toggle", async () => {
    const user = userEvent.setup();
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const mainnet = screen.getByLabelText("Mainnet");
    await user.click(mainnet);
    expect((mainnet as HTMLInputElement).checked).toBe(true);
  });

  it("submit button is disabled when address is empty", () => {
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const submit = screen.getByRole("button", { name: /Analyse account/i }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
  });

  it("submit button enables when address is filled", async () => {
    const user = userEvent.setup();
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const input = screen.getByPlaceholderText(/GXXXXX/i);
    const submit = screen.getByRole("button", { name: /Analyse account/i }) as HTMLButtonElement;

    expect(submit.disabled).toBe(true);
    await user.type(input, "G");
    expect(submit.disabled).toBe(false);
  });

  it("shows error when submitting an invalid address", async () => {
    const user = userEvent.setup();
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const input = screen.getByPlaceholderText(/GXXXXX/i);
    const submit = screen.getByRole("button", { name: /Analyse account/i });
    await user.type(input, "10.0.0.5");
    await user.click(submit);
    expect(screen.getByText(/Invalid address/i)).toBeInTheDocument();
  });

  it("clears error when user modifies input after validation error", async () => {
    const user = userEvent.setup();
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const input = screen.getByPlaceholderText(/GXXXXX/i);
    const submit = screen.getByRole("button", { name: /Analyse account/i });

    // Trigger validation error with invalid address
    await user.type(input, "invalid");
    await user.click(submit);
    expect(screen.getByText(/Invalid address/i)).toBeInTheDocument();

    // Type to clear error
    await user.type(input, "G");
    expect(screen.queryByText(/Invalid address/i)).not.toBeInTheDocument();
  });

  it("accepts a valid address and calls runStellar (mock mode)", async () => {
    const user = userEvent.setup();
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const input = screen.getByPlaceholderText(/GXXXXX/i);
    const submit = screen.getByRole("button", { name: /Analyse account/i });

    await user.type(input, VALID_ADDRESS);
    await user.click(submit);

    // No error shown
    expect(screen.queryByText(/Invalid address/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Enter a Stellar account/i)).not.toBeInTheDocument();

    // Button shows loading state
    await waitFor(() => {
      expect(screen.getByText(/Analysing/i)).toBeInTheDocument();
    });
  });

  it("disables input and button during loading", async () => {
    const user = userEvent.setup();
    render(<StellarAccountInput />, { wrapper: Wrapper });
    const input = screen.getByPlaceholderText(/GXXXXX/i) as HTMLInputElement;
    const submit = screen.getByRole("button", { name: /Analyse account/i }) as HTMLButtonElement;

    await user.type(input, VALID_ADDRESS);
    await user.click(submit);

    await waitFor(() => {
      expect(input.disabled).toBe(true);
      expect(submit.disabled).toBe(true);
    });
  });

  it("shows public data notice", () => {
    render(<StellarAccountInput />, { wrapper: Wrapper });
    expect(screen.getByText(/Public blockchain data only/i)).toBeInTheDocument();
  });
});
