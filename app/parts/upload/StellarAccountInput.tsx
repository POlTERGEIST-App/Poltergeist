import { useState } from "react";
import { useAnalysis } from "@/hooks/useAnalysis";
import { isStellarAddress } from "@/format";
import { Orbit, AlertCircle } from "lucide-react";

export function StellarAccountInput() {
  const { runStellar, status } = useAnalysis();
  const [account, setAccount] = useState("");
  const [network, setNetwork] = useState<"testnet" | "mainnet">("testnet");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = account.trim();
    if (!trimmed) {
      setError("Enter a Stellar account address");
      return;
    }
    if (!isStellarAddress(trimmed)) {
      setError("Invalid address (must start with G, 56 chars)");
      return;
    }

    runStellar(trimmed, network);
  };

  const isLoading = status === "loading";

  return (
    <div className="hairline rounded-lg border bg-glass p-6">
      <div className="flex items-center gap-2 mb-4">
        <Orbit className="text-accent" size={20} />
        <span className="font-mono text-sm font-medium text-text">
          Stellar account
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="stellar-address" className="sr-only">
            Stellar account address
          </label>
          <input
            id="stellar-address"
            type="text"
            value={account}
            onChange={(e) => {
              setAccount(e.target.value);
              if (error) setError(null);
            }}
            placeholder="GXXXXX… (56 characters)"
            disabled={isLoading}
            className="w-full px-3 py-2 rounded border border-hairline bg-bg text-text font-mono text-xs placeholder:text-text-dim focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50 transition-colors"
            style={{ letterSpacing: "0.02em" }}
          />
          {error && (
            <div className="mt-2 flex items-start gap-2 text-xs text-accent">
              <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="network"
              value="testnet"
              checked={network === "testnet"}
              onChange={() => setNetwork("testnet")}
              disabled={isLoading}
              className="w-4 h-4 text-accent border-hairline focus:ring-accent focus:ring-2"
            />
            <span className="font-mono text-xs text-text">Testnet</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="network"
              value="mainnet"
              checked={network === "mainnet"}
              onChange={() => setNetwork("mainnet")}
              disabled={isLoading}
              className="w-4 h-4 text-accent border-hairline focus:ring-accent focus:ring-2"
            />
            <span className="font-mono text-xs text-text">Mainnet</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading || !account.trim()}
          className="w-full px-4 py-2 rounded-full bg-text text-bg font-mono text-xs uppercase hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Analysing…" : "Analyse account"}
        </button>
      </form>

      <p className="mt-4 text-xs text-text-dim leading-relaxed">
        Read-only scan via Horizon. Public blockchain data only.
      </p>
    </div>
  );
}
