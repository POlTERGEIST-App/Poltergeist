import { Link, useLocation } from "react-router-dom";
import { scrollToId } from "@/hooks/useSmoothScroll";

interface WordmarkProps {
  asLink?: boolean;
}

export function Wordmark({ asLink = false }: WordmarkProps) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isHome) {
      e.preventDefault();
      // Scroll to top if already on home page
      scrollToId("top");
    }
  };

  const wordmarkContent = (
    <span className="font-display text-xl tracking-widest">
      POLTERGEIST<span className="text-accent">°</span>
    </span>
  );

  if (asLink) {
    return (
      <Link
        to="/"
        onClick={handleClick}
        aria-label="Poltergeist, go to home page"
        aria-current={isHome ? "page" : undefined}
        className="inline-block hover:opacity-80 transition-opacity"
      >
        {wordmarkContent}
      </Link>
    );
  }

  return wordmarkContent;
}
