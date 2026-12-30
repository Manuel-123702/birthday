"use client";

import { useEffect, useState } from "react";
import { NAV_ITEMS } from "../data/celebration";

interface NavigationProps {
  children?: React.ReactNode;
}

export default function Navigation({ children }: NavigationProps) {
  const [activeId, setActiveId] = useState<string>("accueil");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.replace("#", ""));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="topbar">
      <a className="brand" href="#accueil" aria-label="BESTO et BESTA, retour à l'accueil">
        B<span>&amp;</span>B
      </a>

      <nav className="desktop-nav" aria-label="Navigation principale">
        {NAV_ITEMS.map((item) => {
          const isCurrent = activeId === item.href.replace("#", "");
          return (
            <a
              key={item.href}
              href={item.href}
              className={isCurrent ? "is-active" : ""}
              aria-current={isCurrent ? "location" : undefined}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="topbar-right">
        {children}
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          className="mobile-nav"
          aria-label="Navigation mobile"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeId === item.href.replace("#", "");
            return (
              <a
                key={item.href}
                href={item.href}
                className={isCurrent ? "is-active" : ""}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
