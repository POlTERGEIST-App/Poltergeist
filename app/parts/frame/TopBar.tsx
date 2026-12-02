import { NavLink } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Wordmark } from "./Wordmark";

export function TopBar() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-hairline bg-bg flex-none"
      style={{
        height: "var(--topbar-h)",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-8 w-full">
        {/* Wordmark */}
        <div className="flex-shrink-0">
          <Wordmark asLink={true} />
        </div>

        {/* Center nav */}
        <nav className="flex-1 flex items-center justify-center gap-8">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `text-sm transition-colors ${
                isActive
                  ? "text-text border-b border-accent"
                  : "text-text-dim hover:text-text"
              }`
            }
          >
            Workspace
          </NavLink>
          <NavLink
            to="/investigate"
            className={({ isActive }) =>
              `text-sm transition-colors ${
                isActive
                  ? "text-text border-b border-accent"
                  : "text-text-dim hover:text-text"
              }`
            }
          >
            Investigation
          </NavLink>
          <NavLink
            to="/report"
            className={({ isActive }) =>
              `text-sm transition-colors ${
                isActive
                  ? "text-text border-b border-accent"
                  : "text-text-dim hover:text-text"
              }`
            }
          >
            Report
          </NavLink>
        </nav>

        {/* Summon demo button */}
        <button className="flex-shrink-0 px-6 py-2 rounded-full bg-text text-bg font-sans text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity">
          Summon demo
          <ArrowUpRight size={14} />
        </button>
      </div>
    </header>
  );
}
