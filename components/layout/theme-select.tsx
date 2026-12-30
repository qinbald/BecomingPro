"use client";

import { useState } from "react";
import type { Theme } from "../../lib/schemas/settings";

export function ThemeSelect({ initialTheme, epoch }: { initialTheme: Theme; epoch: string }) {
  const [theme, setTheme] = useState(initialTheme);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save(next: Theme) {
    setSaving(true);
    setMessage("Menyimpan tema…");
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ theme: next }),
      });
      if (!response.ok) {
        setMessage(response.status === 409 ? "Muat ulang untuk mengubah tema." : "Tema gagal disimpan. Coba lagi.");
        return;
      }
      setTheme(next);
      const workspace = document.getElementById("workspace");
      if (workspace) workspace.dataset.theme = next;
      setMessage("Tema tersimpan.");
    } catch {
      setMessage("Tema gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="theme-control">
      <div className="flex items-center gap-3">
        <label htmlFor="theme">Tema</label>
        <select
          id="theme"
          value={theme}
          aria-disabled={saving}
          onChange={(event) => {
            if (!saving) void save(event.currentTarget.value as Theme);
          }}
        >
          <option value="dark">Gelap</option>
          <option value="light">Terang</option>
          <option value="system">Sistem</option>
        </select>
      </div>
      <span className="theme-status" role="status">{message}</span>
    </div>
  );
}
