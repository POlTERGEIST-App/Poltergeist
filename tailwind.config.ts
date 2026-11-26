import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        glass: "var(--glass)",
        hairline: "var(--hairline)",
        text: "var(--text)",
        "text-dim": "var(--text-dim)",
        "text-ghost": "var(--text-ghost)",
        accent: "var(--accent)",
        "accent-hot": "var(--accent-hot)",
        paper: "var(--paper)",
        ink: "var(--ink)",
        "paper-hairline": "var(--paper-hairline)",
        "paper-dim": "var(--paper-dim)",
      },
      fontFamily: {
        display: ["Instrument Serif", "serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["Roboto Mono", "monospace"],
      },
      backgroundImage: {
        grain:
          'url("data:image/svg+xml,%3Csvg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" result="noise" /%3E%3C/filter%3E%3Crect width="400" height="400" filter="url(%23noiseFilter)" opacity="0.05"/%3E%3C/svg%3E")',
      },
    },
  },
  plugins: [
    function ({ addComponents, theme }: any) {
      addComponents({
        ".label-mono": {
          fontFamily: theme("fontFamily.mono"),
          fontSize: "11px",
          fontWeight: "500",
          letterSpacing: "0.12em",
          color: "var(--text-dim)",
          textTransform: "uppercase",
        },
        ".hairline": {
          borderColor: "var(--hairline)",
          borderWidth: "1px",
        },
        ".glass": {
          backgroundColor: "var(--glass)",
          backdropFilter: "blur(18px)",
          borderColor: "var(--hairline)",
          borderWidth: "1px",
        },
      });
    },
  ],
} satisfies Config;
