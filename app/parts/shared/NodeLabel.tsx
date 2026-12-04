import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { formatAddress, isStellarAddress } from "@/format";

interface NodeLabelProps {
  /** Full IP or Stellar address. */
  id: string;
  /** Show a copy-to-clipboard button. Default false. */
  showCopy?: boolean;
  /** Extra className applied to the outer span. */
  className?: string;
}

/**
 * Renders an IP or Stellar address.
 * - Stellar addresses are shortened to "GABC…WXYZ".
 * - IPs are shown as-is.
 * - Full value is always accessible via title + visually-hidden <span>.
 * - Optional copy button.
 */
export function NodeLabel({ id, showCopy = false, className = "" }: NodeLabelProps) {
  const [copied, setCopied] = useState(false);
  const isStellar = isStellarAddress(id);
  const display = formatAddress(id);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono ${className}`}
      title={id}
    >
      <span aria-hidden="true">{display}</span>
      {/* Full text for screen readers */}
      <span className="sr-only">{id}</span>

      {showCopy && isStellar && (
        <button
          onClick={handleCopy}
          aria-label={copied ? "Copied" : `Copy ${id}`}
          className="ml-0.5 p-0.5 rounded transition-colors hover:bg-glass text-text-dim hover:text-text"
        >
          {copied
            ? <Check size={10} className="text-accent" />
            : <Copy size={10} />
          }
        </button>
      )}
    </span>
  );
}
