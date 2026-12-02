import { useEffect, useRef } from "react";

interface Tab {
  id: string;
  label: string;
}

interface TabControlProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

/**
 * Accessible tab control with keyboard navigation (arrow keys).
 * Reusable component from Landing pattern.
 */
export function TabControl({ tabs, activeTab, onTabChange }: TabControlProps) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = tabs.findIndex((t) => t.id === activeTab);
    let nextIndex = currentIndex;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    }

    if (nextIndex !== currentIndex) {
      const nextTab = tabs[nextIndex];
      onTabChange(nextTab.id);
      // Focus the next tab
      tabRefs.current[nextTab.id]?.focus();
    }
  };

  return (
    <div role="tablist" className="flex gap-6 border-b border-hairline px-6 py-3">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          ref={(el) => {
            tabRefs.current[tab.id] = el;
          }}
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={activeTab === tab.id}
          aria-controls={`tabpanel-${tab.id}`}
          tabIndex={activeTab === tab.id ? 0 : -1}
          onClick={() => onTabChange(tab.id)}
          onKeyDown={handleKeyDown}
          className={`font-mono text-sm transition-colors ${
            activeTab === tab.id
              ? "text-text border-b-2 border-accent"
              : "text-text-dim hover:text-text"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
