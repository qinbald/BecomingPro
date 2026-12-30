"use client";

import { useState } from "react";

type TopicOption = { id: string; title: string };

export function SavePracticeNote({
  epoch,
  topics,
  defaultTopicId,
  createDraft,
}: {
  epoch: string;
  topics: readonly TopicOption[];
  defaultTopicId: string | null;
  createDraft: () => { title: string; bodyMarkdown: string; tagText: string };
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [tagText, setTagText] = useState("");
  const [bodyMarkdown, setBodyMarkdown] = useState("");
  const [topicId, setTopicId] = useState<string>(defaultTopicId ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  function openForm() {
    const draft = createDraft();
    setTitle(draft.title);
    setTagText(draft.tagText);
    setBodyMarkdown(draft.bodyMarkdown);
    setTopicId(defaultTopicId ?? "");
    setFeedback(null);
    setOpen(true);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-NetPath-Epoch": epoch,
        },
        body: JSON.stringify({
          title,
          bodyMarkdown,
          kind: "PRACTICE",
          tagText: tagText.trim() || null,
          topicId: topicId || null,
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setFeedback({
          kind: "error",
          text: body?.error?.message ?? "Catatan latihan gagal disimpan. Draf Anda tetap dipertahankan.",
        });
        return;
      }
      setFeedback({
        kind: "ok",
        text: "Catatan latihan tersimpan (tipe PRACTICE). Status penguasaan topik tidak diubah otomatis.",
      });
    } catch {
      setFeedback({
        kind: "error",
        text: "Koneksi ke server lokal gagal. Draf catatan Anda tetap dipertahankan.",
      });
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <div className="practice-save-bar">
        <button type="button" className="btn-secondary" onClick={openForm}>
          Simpan hasil ke Catatan Latihan
        </button>
        <p className="muted text-sm">
          Opsional. Catatan disimpan eksplisit sebagai catatan bertipe PRACTICE dan tidak mengubah status topik.
        </p>
      </div>
    );
  }

  return (
    <form className="practice-note-form" onSubmit={handleSave} aria-label="Simpan catatan latihan">
      <div className="practice-note-head">
        <h3>Simpan ke Catatan Latihan (PRACTICE)</h3>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
          Tutup
        </button>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Judul catatan</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            required
          />
        </label>

        <label className="field">
          <span>Tautkan ke topik (opsional)</span>
          <select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            <option value="">Tanpa tautan topik</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>{topic.title}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Tag (opsional)</span>
          <input
            type="text"
            value={tagText}
            onChange={(e) => setTagText(e.target.value)}
            maxLength={300}
            placeholder="latihan, ipv4, troubleshooting"
          />
        </label>
      </div>

      <label className="field">
        <span>Isi catatan (Markdown)</span>
        <textarea
          rows={7}
          value={bodyMarkdown}
          onChange={(e) => setBodyMarkdown(e.target.value)}
        />
      </label>

      <div className="practice-note-actions">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Menyimpan..." : "Simpan catatan"}
        </button>
        {feedback && (
          <p
            role={feedback.kind === "error" ? "alert" : "status"}
            aria-live="polite"
            className={feedback.kind === "error" ? "feedback-error" : "feedback-ok"}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </form>
  );
}
