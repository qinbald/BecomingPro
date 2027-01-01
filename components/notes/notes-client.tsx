"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatIndonesianDate } from "../../lib/learning/labels";
import { SafeMarkdown } from "../../lib/markdown/render";
import { ConfirmDialog } from "../ui/confirm-dialog";

export type NoteItem = {
  id: string;
  topicId: string | null;
  title: string;
  bodyMarkdown: string;
  kind: "GENERAL" | "PRACTICE";
  tagText: string | null;
  pinned: boolean;
  version: number;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  topic: {
    id: string;
    title: string;
    slug: string;
    moduleId: string;
    effectivelyArchived: boolean;
  } | null;
};

type TopicOption = { id: string; title: string };

export function NotesClient({
  epoch,
  timezone,
  initialNotes,
  topics,
  initialSelectedId,
  startCreating,
}: {
  epoch: string;
  timezone: string;
  initialNotes: NoteItem[];
  topics: TopicOption[];
  initialSelectedId: string | null;
  startCreating: boolean;
}) {
  const [notes, setNotes] = useState<NoteItem[]>(initialNotes);
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<"" | "GENERAL" | "PRACTICE">("");
  const [showArchived, setShowArchived] = useState(false);

  const initialSelected =
    (!startCreating && initialSelectedId ? initialNotes.find((n) => n.id === initialSelectedId) : null)
    ?? (!startCreating ? initialNotes.find((n) => !n.archivedAt) ?? null : null);

  const [mode, setMode] = useState<"create" | "edit">(startCreating || !initialSelected ? "create" : "edit");
  const [selectedId, setSelectedId] = useState<string | null>(initialSelected?.id ?? null);
  const [editorOpen, setEditorOpen] = useState(startCreating || Boolean(initialSelectedId && initialSelected));
  const [previewTab, setPreviewTab] = useState(false);

  const [title, setTitle] = useState(mode === "edit" && initialSelected ? initialSelected.title : "");
  const [bodyMarkdown, setBodyMarkdown] = useState(mode === "edit" && initialSelected ? initialSelected.bodyMarkdown : "");
  const [kind, setKind] = useState<"GENERAL" | "PRACTICE">(mode === "edit" && initialSelected ? initialSelected.kind : "GENERAL");
  const [tagText, setTagText] = useState(mode === "edit" && initialSelected ? initialSelected.tagText ?? "" : "");
  const [topicId, setTopicId] = useState(mode === "edit" && initialSelected ? initialSelected.topicId ?? "" : "");
  const [pinned, setPinned] = useState(mode === "edit" && initialSelected ? initialSelected.pinned : false);

  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmArchive, setConfirmArchive] = useState(false);

  const selectedNote = useMemo(
    () => (selectedId ? notes.find((n) => n.id === selectedId) ?? null : null),
    [notes, selectedId],
  );

  const isDirty = useMemo(() => {
    if (mode === "create") {
      return Boolean(title.trim() || bodyMarkdown.trim() || tagText.trim() || topicId);
    }
    if (!selectedNote) return false;
    return (
      title !== selectedNote.title
      || bodyMarkdown !== selectedNote.bodyMarkdown
      || kind !== selectedNote.kind
      || (tagText.trim() || null) !== selectedNote.tagText
      || (topicId || null) !== selectedNote.topicId
      || pinned !== selectedNote.pinned
    );
  }, [mode, selectedNote, title, bodyMarkdown, kind, tagText, topicId, pinned]);

  function loadNoteIntoEditor(note: NoteItem) {
    setEditorOpen(true);
    setMode("edit");
    setSelectedId(note.id);
    setTitle(note.title);
    setBodyMarkdown(note.bodyMarkdown);
    setKind(note.kind);
    setTagText(note.tagText ?? "");
    setTopicId(note.topicId ?? "");
    setPinned(note.pinned);
    setConflict(false);
    setFeedback(null);
    setPreviewTab(false);
  }

  function startNewNote() {
    if (isDirty && !window.confirm("Buang perubahan catatan yang belum disimpan?")) return;
    setEditorOpen(true);
    setMode("create");
    setSelectedId(null);
    setTitle("");
    setBodyMarkdown("");
    setKind("GENERAL");
    setTagText("");
    setTopicId("");
    setPinned(false);
    setConflict(false);
    setFeedback(null);
    setPreviewTab(false);
  }

  async function handleSave(event?: React.FormEvent) {
    event?.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      if (mode === "create") {
        const response = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
          body: JSON.stringify({
            title,
            bodyMarkdown,
            kind,
            tagText: tagText.trim() || null,
            topicId: topicId || null,
            pinned,
          }),
        });
        const json = await response.json().catch(() => null);
        if (!response.ok) {
          setFeedback({ kind: "error", text: json?.error?.message ?? "Catatan gagal disimpan. Draf dipertahankan." });
          return;
        }
        const created = json.data as NoteItem;
        setNotes((prev) => [created, ...prev]);
        loadNoteIntoEditor(created);
        setFeedback({ kind: "ok", text: "Catatan baru tersimpan." });
      } else if (selectedNote) {
        const response = await fetch(`/api/notes/${selectedNote.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
          body: JSON.stringify({
            expectedVersion: selectedNote.version,
            title,
            bodyMarkdown,
            kind,
            tagText: tagText.trim() || null,
            topicId: topicId || null,
            pinned,
          }),
        });
        const json = await response.json().catch(() => null);
        if (!response.ok) {
          if (response.status === 409 && json?.error?.code === "VERSION_CONFLICT") {
            setConflict(true);
          }
          setFeedback({ kind: "error", text: json?.error?.message ?? "Catatan gagal diperbarui. Draf dipertahankan." });
          return;
        }
        const updated = json.data as NoteItem;
        setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
        loadNoteIntoEditor(updated);
        setFeedback({ kind: "ok", text: "Perubahan catatan tersimpan." });
      }
    } catch {
      setFeedback({ kind: "error", text: "Koneksi gagal. Draf catatan Anda tetap dipertahankan." });
    } finally {
      setSaving(false);
    }
  }

  async function reloadSelectedNote() {
    if (!selectedNote) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/notes/${selectedNote.id}`);
      if (!response.ok) return;
      const json = await response.json();
      const fresh = json.data as NoteItem;
      setNotes((prev) => prev.map((n) => (n.id === fresh.id ? fresh : n)));
      loadNoteIntoEditor(fresh);
      setFeedback({ kind: "ok", text: "Versi terbaru catatan telah dimuat." });
    } finally {
      setSaving(false);
    }
  }

  async function handleArchiveToggle(nextArchived: boolean) {
    if (!selectedNote) return;
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/notes/${selectedNote.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ expectedVersion: selectedNote.version, archived: nextArchived }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 409 && json?.error?.code === "VERSION_CONFLICT") setConflict(true);
        setFeedback({ kind: "error", text: json?.error?.message ?? "Operasi arsip gagal." });
        return;
      }
      const updated = json.data as NoteItem;
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      loadNoteIntoEditor(updated);
      setFeedback({
        kind: "ok",
        text: nextArchived ? "Catatan diarsipkan (isi tetap tersimpan)." : "Catatan dipulihkan.",
      });
    } finally {
      setSaving(false);
      setConfirmArchive(false);
    }
  }

  const filteredNotes = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("id");
    return notes
      .filter((note) => {
        if (!showArchived && note.archivedAt) return false;
        if (kindFilter && note.kind !== kindFilter) return false;
        if (
          needle
          && !note.title.toLocaleLowerCase("id").includes(needle)
          && !note.bodyMarkdown.toLocaleLowerCase("id").includes(needle)
          && !(note.tagText ?? "").toLocaleLowerCase("id").includes(needle)
        ) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          Number(b.pinned) - Number(a.pinned)
          || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [notes, showArchived, kindFilter, search]);

  return (
    <div className="split-pane notes-workspace" data-editor-open={editorOpen}>
      {/* Left: List & Filters */}
      <section className="practice-card" aria-label="Daftar catatan">
        <div className="row-between">
          <h2>Daftar ({filteredNotes.length})</h2>
          <button type="button" className="btn-primary" onClick={startNewNote}>
            + Baru
          </button>
        </div>

        <label className="field">
          <span>Cari catatan</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Judul, isi, atau tag…"
          />
        </label>

        {!editorOpen && isDirty && (
          <button type="button" className="btn-secondary" onClick={() => setEditorOpen(true)}>Lanjutkan draf</button>
        )}
        <details className="study-disclosure">
          <summary>Filter catatan</summary>
        <div className="row-between">
          <label className="field" style={{ flex: 1 }}>
            <span>Tipe</span>
            <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value as "" | "GENERAL" | "PRACTICE")}>
              <option value="">Semua</option>
              <option value="GENERAL">Umum</option>
              <option value="PRACTICE">Latihan</option>
            </select>
          </label>
          <label className="check-row" style={{ paddingTop: "1.2rem" }}>
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            <span>Arsip</span>
          </label>
          </div>
        </details>

        {filteredNotes.length === 0 ? (
          <div className="empty-state">
            <p className="muted text-sm">Belum ada catatan yang cocok.</p>
          </div>
        ) : (
          <div className="compact-list">
            {filteredNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                className={mode === "edit" && selectedId === note.id ? "note-list-item active" : "note-list-item"}
                onClick={() => {
                  if (selectedId === note.id) setEditorOpen(true);
                  else if (!isDirty || window.confirm("Buang perubahan catatan yang belum disimpan?")) loadNoteIntoEditor(note);
                }}
              >
                <div className="row-between">
                  <strong>{note.pinned ? "📌 " : ""}{note.title}</strong>
                  <span className="badge-muted">{note.kind === "PRACTICE" ? "Latihan" : "Umum"}</span>
                </div>
                <span className="muted text-sm">
                  {note.topic ? `${note.topic.title}${note.topic.effectivelyArchived ? " (terarsip)" : ""}` : "Catatan mandiri"}
                </span>
                <span className="muted text-sm">
                  {note.archivedAt ? "Terarsip · " : ""}
                  {formatIndonesianDate(note.updatedAt, timezone)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Right: Editor & Safe Preview */}
      <section className="practice-card notes-editor" aria-label="Editor catatan" hidden={!editorOpen}>
        <button type="button" className="btn-ghost notes-back" onClick={() => setEditorOpen(false)}>Kembali ke daftar</button>
        <div className="row-between">
          <div>
            <h2>{mode === "create" ? "Catatan Baru" : "Sunting Catatan"}</h2>
            {isDirty && <p className="muted text-sm">Ada perubahan belum disimpan.</p>}
          </div>

          {mode === "edit" && selectedNote && (
            <div className="row-inline">
              <a
                href={`/api/notes/${selectedNote.id}/export`}
                className="btn-secondary inline-link"
                download
              >
                Unduh .md
              </a>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => void navigator.clipboard?.writeText(bodyMarkdown)}
              >
                Salin
              </button>
              {selectedNote.archivedAt ? (
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={saving}
                  onClick={() => void handleArchiveToggle(false)}
                >
                  Pulihkan
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-ghost"
                  disabled={saving}
                  onClick={() => setConfirmArchive(true)}
                >
                  Arsipkan
                </button>
              )}
            </div>
          )}
        </div>

        {selectedNote?.archivedAt && (
          <div className="alert-error" role="note">
            Catatan ini berada di arsip. Pulihkan terlebih dahulu untuk menyunting isinya.
          </div>
        )}

        {selectedNote?.topic?.effectivelyArchived && (
          <div className="explanation-box">
            <p className="text-sm">
              Topik tertaut (<strong>{selectedNote.topic.title}</strong>) sedang diarsipkan. Catatan Anda tetap utuh dan dapat disunting.
            </p>
          </div>
        )}

        {conflict && (
          <div className="alert-error" role="alert">
            <p>Konflik versi (409): catatan diubah di tab lain. Draf Anda belum hilang.</p>
            <div className="row-inline" style={{ marginTop: "0.5rem" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => void navigator.clipboard?.writeText(bodyMarkdown)}
              >
                Salin Draf Saya
              </button>
              <button type="button" className="btn-primary" onClick={() => void reloadSelectedNote()}>
                Muat Versi Terbaru
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <p
            role={feedback.kind === "error" ? "alert" : "status"}
            aria-live="polite"
            className={feedback.kind === "error" ? "feedback-error" : "feedback-ok"}
          >
            {feedback.text}
          </p>
        )}

        <form
          className="practice-section"
          onSubmit={handleSave}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
              e.preventDefault();
              void handleSave();
            }
          }}
        >
          <div className="form-grid">
            <label className="field">
              <span>Judul catatan</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={200}
                disabled={Boolean(selectedNote?.archivedAt)}
              />
            </label>

            <label className="field">
              <span>Tipe catatan</span>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as "GENERAL" | "PRACTICE")}
                disabled={Boolean(selectedNote?.archivedAt)}
              >
                <option value="GENERAL">Umum (ringkasan / belum paham / troubleshooting)</option>
                <option value="PRACTICE">Latihan (PRACTICE)</option>
              </select>
            </label>

            <label className="field">
              <span>Tautkan ke topik (opsional)</span>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                disabled={Boolean(selectedNote?.archivedAt)}
              >
                <option value="">Catatan mandiri (tanpa topik)</option>
                {selectedNote?.topic?.effectivelyArchived && (
                  <option value={selectedNote.topic.id}>{selectedNote.topic.title} (terarsip)</option>
                )}
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Tag / label (opsional)</span>
              <input
                type="text"
                value={tagText}
                onChange={(e) => setTagText(e.target.value)}
                placeholder="ringkasan, belum-paham, troubleshooting"
                maxLength={300}
                disabled={Boolean(selectedNote?.archivedAt)}
              />
            </label>
          </div>

          <div className="row-between">
            <div className="segmented" role="tablist" aria-label="Mode editor catatan">
              <button
                type="button"
                role="tab"
                aria-selected={!previewTab}
                className={!previewTab ? "seg-btn active" : "seg-btn"}
                onClick={() => setPreviewTab(false)}
              >
                Tulis
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab}
                className={previewTab ? "seg-btn active" : "seg-btn"}
                onClick={() => setPreviewTab(true)}
              >
                Pratinjau Aman
              </button>
            </div>

            <label className="check-row">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                disabled={Boolean(selectedNote?.archivedAt)}
              />
              <span>Sematkan di atas (Pin)</span>
            </label>
          </div>

          {previewTab ? (
            <div className="explanation-box reading-width">
              {bodyMarkdown.trim() ? (
                <SafeMarkdown content={bodyMarkdown} />
              ) : (
                <p className="muted text-sm">Belum ada isi untuk dipratinjau.</p>
              )}
            </div>
          ) : (
            <label className="field">
              <span>Isi catatan (Markdown)</span>
              <textarea
                rows={12}
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                placeholder="Tulis ringkasan pemahaman, konsep yang belum dipahami, hasil latihan, atau langkah troubleshooting…"
                disabled={Boolean(selectedNote?.archivedAt)}
              />
            </label>
          )}

          {!selectedNote?.archivedAt && (
            <div className="row-between">
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan Catatan (Ctrl+S)"}
              </button>
              {selectedNote?.topic && (
                <Link href={`/learn/${selectedNote.topic.id}`} className="md-link text-sm">
                  Buka topik: {selectedNote.topic.title}
                </Link>
              )}
            </div>
          )}
        </form>
      </section>

      <ConfirmDialog
        open={confirmArchive}
        title="Arsipkan catatan ini?"
        description="Catatan akan disembunyikan dari daftar aktif dan pencarian utama, tetapi seluruh isinya tetap tersimpan dan dapat dipulihkan kapan saja."
        confirmLabel="Arsipkan Catatan"
        danger
        busy={saving}
        onConfirm={() => void handleArchiveToggle(true)}
        onCancel={() => setConfirmArchive(false)}
      />
    </div>
  );
}
