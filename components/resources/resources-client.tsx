"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RESOURCE_TYPE_LABELS } from "../../lib/learning/labels";
import { RESOURCE_TYPES } from "../../lib/schemas/capture";
import { ConfirmDialog } from "../ui/confirm-dialog";
import { Icon } from "../ui/icons";

export type ResourceItem = {
  id: string;
  topicId: string | null;
  title: string;
  type: string;
  url: string | null;
  citation: string | null;
  notes: string | null;
  attribution: string | null;
  studyStatus: "SAVED" | "READ";
  origin: "BUILTIN" | "USER";
  archivedAt: string | null;
  topic: {
    id: string;
    title: string;
    effectivelyArchived: boolean;
  } | null;
};

type TopicOption = { id: string; title: string };

export function ResourcesClient({
  epoch,
  initialResources,
  topics,
  initialSelectedId,
  startCreating,
}: {
  epoch: string;
  initialResources: ResourceItem[];
  topics: TopicOption[];
  initialSelectedId: string | null;
  startCreating: boolean;
}) {
  const [resources, setResources] = useState<ResourceItem[]>(initialResources);
  const [search, setSearch] = useState("");
  const [originFilter, setOriginFilter] = useState<"" | "BUILTIN" | "USER">("");
  const [scopeFilter, setScopeFilter] = useState<"" | "global" | "topic">("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "SAVED" | "READ">("");
  const [showArchived, setShowArchived] = useState(false);

  const [formOpen, setFormOpen] = useState(startCreating);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<(typeof RESOURCE_TYPES)[number]>("DOC");
  const [url, setUrl] = useState("");
  const [citation, setCitation] = useState("");
  const [notes, setNotes] = useState("");
  const [attribution, setAttribution] = useState("");
  const [topicId, setTopicId] = useState("");
  const [studyStatus, setStudyStatus] = useState<"SAVED" | "READ">("SAVED");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ResourceItem | null>(null);

  function openCreateForm() {
    setEditingId(null);
    setTitle("");
    setType("DOC");
    setUrl("");
    setCitation("");
    setNotes("");
    setAttribution("");
    setTopicId("");
    setStudyStatus("SAVED");
    setFeedback(null);
    setFormOpen(true);
  }

  function openEditForm(item: ResourceItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setType(item.type as (typeof RESOURCE_TYPES)[number]);
    setUrl(item.url ?? "");
    setCitation(item.citation ?? "");
    setNotes(item.notes ?? "");
    setAttribution(item.attribution ?? "");
    setTopicId(item.topicId ?? "");
    setStudyStatus(item.studyStatus);
    setFeedback(null);
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusyId("save");
    setFeedback(null);
    try {
      const payload = {
        title,
        type,
        url: url.trim() || null,
        citation: citation.trim() || null,
        notes: notes.trim() || null,
        attribution: attribution.trim() || null,
        topicId: topicId || null,
        studyStatus,
      };
      const endpoint = editingId ? `/api/resources/${editingId}` : "/api/resources";
      const method = editingId ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Sumber belajar gagal disimpan." });
        return;
      }
      const saved = json.data as ResourceItem;
      if (editingId) {
        setResources((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
        setFeedback({ kind: "ok", text: `Referensi "${saved.title}" diperbarui.` });
      } else {
        setResources((prev) => [saved, ...prev]);
        setFeedback({ kind: "ok", text: `Referensi "${saved.title}" ditambahkan.` });
      }
      setFormOpen(false);
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleRead(item: ResourceItem) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      const nextStatus = item.studyStatus === "READ" ? "SAVED" : "READ";
      const response = await fetch(`/api/resources/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ studyStatus: nextStatus }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Status baca gagal diubah." });
        return;
      }
      setResources((prev) => prev.map((r) => (r.id === item.id ? json.data : r)));
    } finally {
      setBusyId(null);
    }
  }

  async function handleArchive(item: ResourceItem, nextArchived: boolean) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/resources/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ archived: nextArchived }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Gagal mengubah status arsip." });
        return;
      }
      setResources((prev) => prev.map((r) => (r.id === item.id ? json.data : r)));
      setFeedback({
        kind: "ok",
        text: nextArchived ? `Referensi "${item.title}" diarsipkan.` : `Referensi "${item.title}" dipulihkan.`,
      });
    } finally {
      setBusyId(null);
      setArchiveTarget(null);
    }
  }

  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("id");
    return resources.filter((res) => {
      if (!showArchived && res.archivedAt) return false;
      if (originFilter && res.origin !== originFilter) return false;
      if (scopeFilter === "global" && res.topicId !== null) return false;
      if (scopeFilter === "topic" && res.topicId === null) return false;
      if (typeFilter && res.type !== typeFilter) return false;
      if (statusFilter && res.studyStatus !== statusFilter) return false;
      if (
        needle
        && !res.title.toLocaleLowerCase("id").includes(needle)
        && !(res.notes ?? "").toLocaleLowerCase("id").includes(needle)
        && !(res.citation ?? "").toLocaleLowerCase("id").includes(needle)
        && !(res.attribution ?? "").toLocaleLowerCase("id").includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [resources, showArchived, originFilter, scopeFilter, typeFilter, statusFilter, search]);

  return (
    <div className="practice-workspace">
      <section className="practice-card" aria-label="Filter referensi">
        <div className="study-toolbar">
          <label className="field study-search-field">
            <Icon name="search" />
            <span className="sr-only">Cari referensi</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="RFC, Cisco, MikroTik, Wireshark…"
            />
          </label>
          <details className="study-filter">
            <summary className="btn-secondary"><Icon name="filter" /> Filter</summary>
            <div className="study-filter-content">
          <label className="field">
            <span>Asal sumber</span>
            <select value={originFilter} onChange={(e) => setOriginFilter(e.target.value as "" | "BUILTIN" | "USER")}>
              <option value="">Semua</option>
              <option value="BUILTIN">Bawaan NetPath</option>
              <option value="USER">Tambahan Saya</option>
            </select>
          </label>
          <label className="field">
            <span>Cakupan</span>
            <select value={scopeFilter} onChange={(e) => setScopeFilter(e.target.value as "" | "global" | "topic")}>
              <option value="">Global &amp; Topik</option>
              <option value="global">Referensi Global</option>
              <option value="topic">Tertaut Topik</option>
            </select>
          </label>
          <label className="field">
            <span>Kategori</span>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">Semua kategori</option>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>{RESOURCE_TYPE_LABELS[t] ?? t}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Status baca</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "" | "SAVED" | "READ")}>
              <option value="">Semua</option>
              <option value="SAVED">Disimpan</option>
              <option value="READ">Sudah dibaca</option>
            </select>
          </label>
          <label className="check-row" style={{ paddingBottom: "0.55rem" }}>
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            <span>Arsip</span>
          </label>
            </div>
          </details>
          <button
            type="button"
            className="btn-primary"
            onClick={() => (formOpen ? setFormOpen(false) : openCreateForm())}
          >
            {formOpen ? "Tutup Form" : "+ Tambah Referensi"}
          </button>
        </div>

        {feedback && (
          <p
            role={feedback.kind === "error" ? "alert" : "status"}
            aria-live="polite"
            className={feedback.kind === "error" ? "feedback-error" : "feedback-ok"}
          >
            {feedback.text}
          </p>
        )}

        {formOpen && (
          <form className="practice-note-form" onSubmit={handleSubmit}>
            <h3>{editingId ? "Sunting Referensi" : "Tambah Referensi Baru"}</h3>
            <div className="form-grid">
              <label className="field">
                <span>Judul sumber</span>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />
              </label>
              <label className="field">
                <span>Kategori</span>
                <select value={type} onChange={(e) => setType(e.target.value as (typeof RESOURCE_TYPES)[number])}>
                  {RESOURCE_TYPES.map((t) => (
                    <option key={t} value={t}>{RESOURCE_TYPE_LABELS[t] ?? t}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Tautkan ke topik (opsional)</span>
                <select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                  <option value="">Referensi global</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Status baca</span>
                <select value={studyStatus} onChange={(e) => setStudyStatus(e.target.value as "SAVED" | "READ")}>
                  <option value="SAVED">Disimpan</option>
                  <option value="READ">Sudah dibaca</option>
                </select>
              </label>
            </div>

            <div className="form-grid">
              <label className="field">
                <span>URL (http/https tanpa kredensial)</span>
                <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.rfc-editor.org/info/rfc826/" />
              </label>
              <label className="field">
                <span>Sitasi (wajib jika tanpa URL)</span>
                <input type="text" value={citation} onChange={(e) => setCitation(e.target.value)} placeholder="Penulis — Judul Buku, Bab X" />
              </label>
            </div>

            <div className="form-grid">
              <label className="field">
                <span>Atribusi / penerbit (opsional)</span>
                <input type="text" value={attribution} onChange={(e) => setAttribution(e.target.value)} maxLength={2000} />
              </label>
              <label className="field">
                <span>Catatan pribadi (opsional)</span>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
            </div>

            <div className="row-inline">
              <button type="submit" className="btn-primary" disabled={busyId === "save"}>
                {busyId === "save" ? "Menyimpan…" : "Simpan Referensi"}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setFormOpen(false)}>Batal</button>
            </div>
          </form>
        )}
      </section>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p className="muted text-sm">Tidak ada referensi yang cocok dengan filter.</p>
        </div>
      ) : (
        <div className="compact-list">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={initialSelectedId === item.id ? "topic-row" : "topic-row"}
              style={initialSelectedId === item.id ? { borderColor: "var(--accent)" } : undefined}
            >
              <div className="row-between">
                <div className="row-inline">
                  <strong>{item.title}</strong>
                  <span className="badge-muted">{RESOURCE_TYPE_LABELS[item.type] ?? item.type}</span>
                  <span className={item.origin === "BUILTIN" ? "badge-info" : "badge-muted"}>
                    {item.origin === "BUILTIN" ? "Bawaan" : "Pribadi"}
                  </span>
                  <span className={item.studyStatus === "READ" ? "badge-ok" : "badge-muted"}>
                    {item.studyStatus === "READ" ? "Sudah dibaca" : "Disimpan"}
                  </span>
                  {item.archivedAt && <span className="badge-amber">Terarsip</span>}
                </div>

                <div className="row-inline">
                  {!item.archivedAt && (
                    <>
                      <button
                        type="button"
                        className="chip-btn"
                        disabled={busyId === item.id}
                        onClick={() => void handleToggleRead(item)}
                      >
                        {item.studyStatus === "READ" ? "Tandai Belum Dibaca" : "Tandai Sudah Dibaca"}
                      </button>
                      <button type="button" className="chip-btn" onClick={() => openEditForm(item)}>
                        Edit
                      </button>
                      <button type="button" className="chip-btn" onClick={() => setArchiveTarget(item)}>
                        Arsipkan
                      </button>
                    </>
                  )}
                  {item.archivedAt && (
                    <button
                      type="button"
                      className="chip-btn"
                      disabled={busyId === item.id}
                      onClick={() => void handleArchive(item, false)}
                    >
                      Pulihkan
                    </button>
                  )}
                </div>
              </div>

              {item.url && (
                <p>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="md-link text-sm">
                    {item.url} ↗
                  </a>
                </p>
              )}
              {item.citation && <p className="muted text-sm">Sitasi: {item.citation}</p>}
              {item.notes && <p className="text-sm">{item.notes}</p>}
              <p className="muted text-sm">
                {item.topic ? (
                  <>
                    Topik:{" "}
                    <Link href={`/learn/${item.topic.id}`} className="md-link">
                      {item.topic.title}
                    </Link>
                    {item.topic.effectivelyArchived ? " (terarsip)" : ""}
                  </>
                ) : (
                  "Referensi global"
                )}
                {item.attribution ? ` · ${item.attribution}` : ""}
              </p>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={archiveTarget !== null}
        title={`Arsipkan referensi "${archiveTarget?.title ?? ""}"?`}
        description="Referensi akan disembunyikan dari daftar aktif tetapi tetap tersimpan dan dapat dipulihkan."
        confirmLabel="Arsipkan Referensi"
        danger
        busy={busyId !== null}
        onConfirm={() => {
          if (archiveTarget) void handleArchive(archiveTarget, true);
        }}
        onCancel={() => setArchiveTarget(null)}
      />
    </div>
  );
}
