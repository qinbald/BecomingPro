"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Theme } from "../../lib/schemas/settings";
import { ActionMenu } from "../ui/action-menu";
import { Icon } from "../ui/icons";
import { GlobalSearch } from "./global-search";

const PRIMARY_LINKS = [
  { href: "/", label: "Beranda", icon: "dashboard" },
  { href: "/roadmap", label: "Roadmap", icon: "roadmap" },
  { href: "/learn", label: "Materi", icon: "learn" },
] as const;

const TOOL_LINKS = [
  { href: "/notes", label: "Catatan", icon: "notes" },
  { href: "/resources", label: "Referensi", icon: "resources" },
  { href: "/practice", label: "Latihan", icon: "practice" },
] as const;

export function WorkspaceShell({ theme, children }: { theme: Theme; children: ReactNode }) {
  const pathname = usePathname();
  const isCurrent = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  return (
    <div className="workspace app-shell" id="workspace" data-theme={theme}>
      <a className="skip-link" href="#main">Langsung ke konten</a>
      <div className="shell-main">
        <header className="topbar workspace-header">
          <div className="topbar-inner workspace-header-inner">
            <Link href="/" className="wordmark workspace-mark">
              <span className="workspace-mark-symbol"><Icon name="roadmap" size={19} /></span>
              NetPath
            </Link>
            <nav className="primary-nav" aria-label="Navigasi utama">
              {PRIMARY_LINKS.map(({ href, label, icon }) => (
                <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>
                  <Icon name={icon} size={17} />{label}
                </Link>
              ))}
            </nav>
            <div className="workspace-actions">
              <GlobalSearch />
              <ActionMenu label="Alat" icon="tools">
                {TOOL_LINKS.map(({ href, label, icon }) => (
                  <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>
                    <Icon name={icon} size={17} />{label}
                  </Link>
                ))}
              </ActionMenu>
              <Link href="/settings" className="icon-btn" aria-label="Pengaturan" title="Pengaturan"
                aria-current={isCurrent("/settings") ? "page" : undefined}>
                <Icon name="settings" />
              </Link>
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
