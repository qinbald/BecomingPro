"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { STATUS_LABELS, STATUS_OPTIONS, statusBadgeClass } from "../../lib/learning/labels";
import type { LearningStatus } from "../../lib/learning/progress";

export type LibraryTopicItem = {
  id: string;
  moduleId: string;
  moduleTitle: string;
  slug: string;
  title: string;
  summary: string;
  contentState: "OUTLINE" | "READY";
  status: LearningStatus;
  bookmarked: boolean;
};

export function LibraryClient({
  modules,
  topics,
  recommendedIds,
}: {
  modules: { id: string; title: string }[];
  topics: LibraryTopicItem[];
  recommendedIds: string[];
}) {
  const [search, setSearch] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [contentState, setContentState] = useState<"" | "READY" | "OUTLINE">("");
  const [status, setStatus] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const recommended = useMemo(() => {
    const byId = new Map(topics.map((t) => [t.id, t]));
    return recommendedIds.map((id) => byId.get(id)).filter((t): t is LibraryTopicItem => Boolean(t));
  }, [topics, recommendedIds]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("id");
    return topics.filter((topic) => {
      if (moduleId && topic.moduleId !== moduleId) return false;
      if (contentState && topic.contentState !== contentState) return false;
      if (status && topic.status !== status) return false;
      if (bookmarkedOnly && !topic.bookmarked) return false;
      if (
        needle
        && !topic.title.toLocaleLowerCase("id").includes(needle)
        && !topic.summary.toLocaleLowerCase("id").includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [topics, moduleId, contentState, status, bookmarkedOnly, search]);

  const readyCount = topics.filter((t) => t.contentState === "READY").length;
  const outlineCount = topics.length - readyCount;

  return (
    <div className="practice-workspace">
      {recommended.length > 0 && (
        <section className="practice-card" aria-labelledby="recommended-heading">
          <div>
            <h2 id="recommended-heading">Jalur Rekomendasi Pemula ({recommended.length} Materi Siap Baca)</h2>
            <p className="muted text-sm">
              Urutan saran untuk memulai fondasi jaringan komputer. Anda tetap bebas membuka topik mana saja.
            </p>
          </div>
          <ol className="timeline-list">
            {recommended.map((topic, idx) => (
              <li key={topic.id}>
                <Link href={`/learn/${topic.id}`} className="search-result-link">
                  <div className="search-result-head">
                    <strong><span className="mono">{idx + 1}.</span> {topic.title}</strong>
                    <span className={statusBadgeClass(topic.status)}>
                      {STATUS_LABELS[topic.status]}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="practice-card" aria-label="Filter perpustakaan materi">
        <div className="row-between">
          <p className="muted text-sm">
            Total aktif: <strong className="mono">{topics.length}</strong> topik (
            <strong>{readyCount}</strong> siap baca, <strong>{outlineCount}</strong> outline kerangka belajar).
          </p>
        </div>

        <div className="filter-bar">
          <label className="field">
            <span>Cari materi</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau ringkasan…"
            />
          </label>
          <label className="field">
            <span>Modul</span>
            <select value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
              <option value="">Semua modul</option>
              {modules.map((mod) => (
                <option key={mod.id} value={mod.id}>{mod.title}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Kesiapan naskah</span>
            <select value={contentState} onChange={(e) => setContentState(e.target.value as "" | "READY" | "OUTLINE")}>
              <option value="">Semua</option>
              <option value="READY">Siap baca (READY)</option>
              <option value="OUTLINE">Outline (Kerangka)</option>
            </select>
          </label>
          <label className="field">
            <span>Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Semua status</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>
          <label className="check-row" style={{ paddingBottom: "0.55rem" }}>
            <input
              type="checkbox"
              checked={bookmarkedOnly}
              onChange={(e) => setBookmarkedOnly(e.target.checked)}
            />
            <span>Bookmark saja</span>
          </label>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>Tidak ada materi yang sesuai filter.</p>
        </div>
      ) : (
        <div className="compact-list">
          {filtered.map((topic) => (
            <article key={topic.id} className="topic-row">
              <div className="row-between">
                <div className="row-inline">
                  <Link href={`/learn/${topic.id}`} className="topic-row-title">
                    {topic.title}
                  </Link>
                  <span className={topic.contentState === "READY" ? "badge-info" : "badge-muted"}>
                    {topic.contentState === "READY" ? "Siap baca" : "Outline"}
                  </span>
                  {topic.bookmarked && <span className="badge-amber">Bookmark</span>}
                </div>
                <span className={statusBadgeClass(topic.status)}>
                  {STATUS_LABELS[topic.status]}
                </span>
              </div>
              <p className="muted text-sm">{topic.moduleTitle}{topic.summary ? ` — ${topic.summary}` : ""}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
