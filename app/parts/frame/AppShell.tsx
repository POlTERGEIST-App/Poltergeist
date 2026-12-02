import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { TopBar } from "./TopBar";
import { GrainOverlay } from "./GrainOverlay";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import "lenis/dist/lenis.css";

interface AppShellProps {
  children: ReactNode;
  isPaper?: boolean;
}

export function AppShell({ children, isPaper = false }: AppShellProps) {
  useSmoothScroll();
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div
      className={isPaper ? "paper-theme" : ""}
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100svh",
        height: "100svh",
      }}
    >
      <GrainOverlay />
      <TopBar />
      <main
        className="relative z-0 flex-1"
        style={{ minHeight: 0, display: "flex", flexDirection: "column" }}
      >
        {children}
      </main>
    </div>
  );
}
