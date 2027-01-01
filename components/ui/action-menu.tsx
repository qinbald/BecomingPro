"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./icons";

export function ActionMenu({ label, icon = "more", children }: {
  label: string;
  icon?: "more" | "tools";
  children: ReactNode;
}) {
  const disclosure = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      const menu = disclosure.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    }

    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  return (
    <details
      ref={disclosure}
      className="action-menu"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        const menu = event.currentTarget;
        if (event.key !== "Escape" || !menu.open) return;
        event.stopPropagation();
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }}
    >
      <summary className="icon-btn" aria-label={label} title={label}><Icon name={icon} /></summary>
      <div className="action-menu-items" onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("button:not(:disabled), a[href]")) {
          event.currentTarget.parentElement?.querySelector("summary")?.focus();
          if (disclosure.current) disclosure.current.open = false;
        }
      }}>
        {children}
      </div>
    </details>
  );
}
