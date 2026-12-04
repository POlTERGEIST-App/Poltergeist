import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Wordmark } from "./Wordmark";

export function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close menu on route change (body scroll unlock too)
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors ${
      isActive
        ? "text-text border-b border-accent"
        : "text-text-dim hover:text-text"
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `block w-full text-left px-6 py-4 font-mono text-base border-b border-hairline transition-colors ${
      isActive ? "text-text bg-glass" : "text-text-dim hover:text-text hover:bg-glass"
    }`;

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-hairline bg-bg flex-none animate-fade-in"
        style={{ height: "var(--topbar-h)", boxSizing: "border-box", display: "flex", alignItems: "center" }}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-8 w-full">
          {/* Wordmark */}
          <div className="flex-shrink-0">
            <Wordmark asLink={true} />
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex flex-1 items-center justify-center gap-8">
            <NavLink to="/dashboard" className={navLinkClass}>Workspace</NavLink>
            <NavLink to="/investigate" className={navLinkClass}>Investigation</NavLink>
            <NavLink to="/report" className={navLinkClass}>Report</NavLink>
          </nav>

          {/* Desktop CTA */}
          <NavLink
            to="/dashboard"
            className="hidden md:flex flex-shrink-0 px-6 py-2 rounded-full bg-text text-bg font-sans text-sm font-medium items-center gap-2 hover:opacity-90 transition-opacity"
          >
            Summon demo
            <ArrowUpRight size={14} />
          </NavLink>

          {/* Mobile hamburger */}
          <button
            className="md:hidden flex-shrink-0 p-2 rounded-sm transition-colors hover:bg-glass"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} className="text-text" /> : <Menu size={20} className="text-text" />}
          </button>
        </div>
      </header>

      {/* Mobile drawer overlay */}
      {menuOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <nav
        className="md:hidden fixed top-0 right-0 z-40 h-full w-72 bg-bg border-l border-hairline flex flex-col"
        style={{
          transform: menuOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.35s cubic-bezier(0.2, 0.7, 0.1, 1)",
          paddingTop: "var(--topbar-h)",
          visibility: menuOpen ? "visible" : "hidden",
        }}
        aria-label="Mobile navigation"
      >
        <div className="flex-1 overflow-y-auto">
          <NavLink to="/"           className={mobileNavClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/dashboard"  className={mobileNavClass} onClick={() => setMenuOpen(false)}>Workspace</NavLink>
          <NavLink to="/investigate" className={mobileNavClass} onClick={() => setMenuOpen(false)}>Investigation</NavLink>
          <NavLink to="/report"     className={mobileNavClass} onClick={() => setMenuOpen(false)}>Report</NavLink>
        </div>
        <div className="p-6 border-t border-hairline">
          <NavLink
            to="/dashboard"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-text px-6 py-3 font-mono text-sm font-medium text-bg hover:opacity-90 transition-opacity"
          >
            Summon demo <ArrowUpRight size={14} />
          </NavLink>
        </div>
      </nav>
    </>
  );
}
