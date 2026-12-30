"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import type { Theme } from "../../lib/schemas/settings";
import { Icon } from "../ui/icons";
import { GlobalSearch } from "./global-search";
import { ThemeSelect } from "./theme-select";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "dashboard" as const },
  { href: "/roadmap", label: "Roadmap", icon: "roadmap" as const },
  { href: "/learn", label: "Materi", icon: "learn" as const },
  { href: "/notes", label: "Catatan", icon: "notes" as const },
  { href: "/resources", label: "Referensi", icon: "resources" as const },
  { href: "/practice", label: "Latihan", icon: "practice" as const },
  { href: "/settings", label: "Pengaturan", icon: "settings" as const },
];

export function WorkspaceShell({
  theme,
  epoch,
  children,
}: {
  theme: Theme;
  epoch?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className="workspace app-shell" id="workspace" data-theme={theme}>
      <a className="skip-link" href="#main">Langsung ke konten</a>

      <aside className="sidebar" aria-label="Navigasi utama">
        <div className="sidebar-brand">
          <Link href="/" className="wordmark">NetPath</Link>
          <span className="sidebar-sub">Practical</span>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "sidebar-link active" : "sidebar-link"}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {drawerOpen && (
        <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside
            className="mobile-drawer"
            aria-label="Navigasi seluler"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head">
              <span className="wordmark">NetPath</span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup menu navigasi"
                onClick={() => setDrawerOpen(false)}
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <nav className="sidebar-nav">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={active ? "sidebar-link active" : "sidebar-link"}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <Icon name={item.icon} size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-inner">
            <div className="topbar-left">
              <button
                type="button"
                className="mobile-menu-btn"
                aria-label="Buka menu navigasi"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen(true)}
              >
                <Icon name="menu" size={20} />
              </button>
              <Link href="/" className="wordmark mobile-brand">NetPath</Link>
              <GlobalSearch />
            </div>
            <div className="topbar-right">
              <Link href="/notes?new=1" className="quick-note-btn">
                <Icon name="plus" size={15} />
                <span>Catatan</span>
              </Link>
              {epoch && <ThemeSelect initialTheme={theme} epoch={epoch} />}
            </div>
          </div>
        </header>

        <main className="shell-content" id="main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
