"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui/icons";

type SearchResultItem = {
  id: string;
  type: "topic" | "note" | "resource";
  title: string;
  snippet: string;
  href: string;
  moduleTitle?: string;
  contentState?: string;
  status?: string;
  kind?: string;
  tagText?: string | null;
  topicArchived?: boolean;
  resourceType?: string;
  origin?: string;
};

type SearchResponse = {
  query: string;
  topics: { items: SearchResultItem[]; total: number };
  notes: { items: SearchResultItem[]; total: number };
  resources: { items: SearchResultItem[]; total: number };
};

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [queryText, setQueryText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) closeModal();
        else setOpen(true);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [open]);

  useEffect(() => {
    if (open && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trimmed = queryText.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=10`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          setError("Pencarian gagal dijalankan.");
          return;
        }
        const json = await res.json();
        setResults(json.data);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Tidak dapat terhubung ke pencarian lokal.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, queryText]);

  function handleQueryChange(next: string) {
    setQueryText(next);
    if (!next.trim()) {
      setResults(null);
      setError(null);
      setLoading(false);
    }
  }

  function closeModal() {
    dialogRef.current?.close();
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }

  const totalMatches = results
    ? results.topics.total + results.notes.total + results.resources.total
    : 0;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="search-trigger"
        onClick={() => setOpen(true)}
        aria-label="Buka pencarian global (Ctrl+K)"
        aria-haspopup="dialog"
        title="Cari (Ctrl+K)"
      >
        <Icon name="search" size={16} />
        <span className="search-trigger-text">Cari</span>
        <kbd className="search-kbd">Ctrl+K</kbd>
      </button>

      {open && (
        <dialog
          ref={dialogRef}
          className="search-dialog"
          aria-label="Pencarian global NetPath"
          onCancel={(event) => { event.preventDefault(); closeModal(); }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closeModal();
              return;
            }
            if (event.key !== "Tab") return;
            const controls = event.currentTarget.querySelectorAll<HTMLElement>("input, button, a[href]");
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
              event.preventDefault();
              (event.shiftKey ? last : first)?.focus();
            }
          }}
          onClick={(event) => { if (event.target === event.currentTarget) closeModal(); }}
        >
          <div className="search-dialog-content">
            <div className="search-input-row">
              <Icon name="search" size={18} />
              <label htmlFor="global-search-input" className="sr-only">Kata kunci pencarian</label>
              <input
                ref={inputRef}
                id="global-search-input"
                type="search"
                value={queryText}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Ketik judul topik, isi catatan, atau sumber belajar…"
                autoComplete="off"
              />
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup pencarian"
                onClick={closeModal}
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div className="search-body" aria-live="polite">
              {loading && <p className="muted text-sm">Mencari…</p>}
              {error && <div className="alert-error" role="alert">{error}</div>}

              {!loading && !error && !queryText.trim() && (
                <p className="muted text-sm">
                  Cari topik aktif, catatan pribadi, dan referensi resmi (mis. <code>ARP</code>, <code>subnet</code>, <code>VLAN</code>, <code>RFC</code>). Arsip dikecualikan secara bawaan.
                </p>
              )}

              {!loading && !error && results && totalMatches === 0 && (
                <div className="empty-state">
                  <p>Tidak ditemukan hasil untuk &ldquo;{results.query}&rdquo;.</p>
                  <p className="muted text-sm">Coba istilah lebih singkat atau periksa halaman Catatan / Referensi.</p>
                </div>
              )}

              {!loading && !error && results && totalMatches > 0 && (
                <div className="search-groups">
                  {results.topics.items.length > 0 && (
                    <div className="search-group">
                      <h3>Materi ({results.topics.total})</h3>
                      <ul>
                        {results.topics.items.map((item) => (
                          <li key={item.id}>
                            <Link href={item.href} className="search-result-link" onClick={closeModal}>
                              <div className="search-result-head">
                                <strong>{item.title}</strong>
                                <span className={item.contentState === "READY" ? "badge-info" : "badge-muted"}>
                                  {item.contentState === "READY" ? "Siap baca" : "Outline"}
                                </span>
                              </div>
                              <p className="muted text-sm">{item.moduleTitle} · {item.snippet}</p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {results.notes.items.length > 0 && (
                    <div className="search-group">
                      <h3>Catatan ({results.notes.total})</h3>
                      <ul>
                        {results.notes.items.map((item) => (
                          <li key={item.id}>
                            <Link href={item.href} className="search-result-link" onClick={closeModal}>
                              <div className="search-result-head">
                                <strong>{item.title}</strong>
                                <span className="badge-muted">
                                  {item.kind === "PRACTICE" ? "Latihan" : "Umum"}
                                  {item.topicArchived ? " · Topik terarsip" : ""}
                                </span>
                              </div>
                              <p className="muted text-sm">{item.snippet}</p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {results.resources.items.length > 0 && (
                    <div className="search-group">
                      <h3>Referensi ({results.resources.total})</h3>
                      <ul>
                        {results.resources.items.map((item) => (
                          <li key={item.id}>
                            <Link href={item.href} className="search-result-link" onClick={closeModal}>
                              <div className="search-result-head">
                                <strong>{item.title}</strong>
                                <span className="badge-muted">
                                  {item.resourceType} · {item.origin === "BUILTIN" ? "Bawaan" : "Pribadi"}
                                </span>
                              </div>
                              <p className="muted text-sm">{item.snippet}</p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
