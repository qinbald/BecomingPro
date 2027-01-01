"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { STATUS_LABELS, STATUS_OPTIONS, statusBadgeClass } from "../../lib/learning/labels";
import type { LearningStatus } from "../../lib/learning/progress";
import { Icon } from "../ui/icons";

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
  const [contentState, setContentState] = useState<"" | "READY" | "OUTLINE">("READY");
  const [status, setStatus] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const recommended = useMemo(() => {
    const byId = new Map(topics.map((t) => [t.id, t]));
    return recommendedIds.map((id) => byId.get(id)).filter((t): t is LibraryTopicItem => t?.contentState === "READY");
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

  const readyCount = topics.filter((topic) => topic.contentState === "READY").length;
  const outlineCount = topics.length - readyCount;
  const activeFilters = Number(Boolean(moduleId)) + Number(Boolean(status)) + Number(bookmarkedOnly);
  const moduleColors = new Map(modules.map((module, index) => [module.id, index % 4]));

  return (
    <div className="practice-workspace">
      <div className="study-toolbar">
        <label className="field study-search-field">
          <span className="sr-only">Cari materi</span>
          <Icon name="search" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari judul atau ringkasan…" />
        </label>

        <details className="study-filter">
          <summary className="btn-secondary">
            <Icon name="filter" /> Filter{activeFilters ? ` (${activeFilters})` : ""}
          </summary>
          <div className="study-filter-content">
            <label className="field">
              <span>Modul</span>
              <select value={moduleId} onChange={(event) => setModuleId(event.target.value)}>
                <option value="">Semua modul</option>
                {modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">Semua status</option>
                {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label className="check-row">
              <input type="checkbox" checked={bookmarkedOnly} onChange={(event) => setBookmarkedOnly(event.target.checked)} />
              <span>Bookmark saja</span>
            </label>
          </div>
        </details>
      </div>

      <div className="study-collection">
        <div className="study-segment" role="group" aria-label="Kesiapan materi">
          <button type="button" aria-pressed={contentState === "READY"} onClick={() => setContentState("READY")}>Siap baca <span>{readyCount}</span></button>
          <button type="button" aria-pressed={contentState === "OUTLINE"} onClick={() => setContentState("OUTLINE")}>Outline <span>{outlineCount}</span></button>
          <button type="button" aria-pressed={contentState === ""} onClick={() => setContentState("")}>Semua</button>
        </div>
        {recommended.length > 0 && (
          <details className="study-filter study-recommendations">
            <summary className="btn-secondary"><Icon name="roadmap" /> Jalur pemula <Icon name="chevron" size={15} /></summary>
            <div className="study-filter-content">
              <h2>Jalur pemula</h2>
              <ol className="study-path-list">
                {recommended.map((topic) => <li key={topic.id}><Link href={`/learn/${topic.id}`} className="study-text-link">{topic.title}</Link></li>)}
              </ol>
            </div>
          </details>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><p>Tidak ada materi yang sesuai pencarian dan filter.</p></div>
      ) : contentState === "OUTLINE" ? (
        <ul className="study-outlines">
          {filtered.map((topic) => (
            <li key={topic.id}>
              <Link href={`/learn/${topic.id}`} className="study-outline-row">
                <span><strong>{topic.title}</strong><small className="muted">{topic.moduleTitle}</small></span>
                <Icon name="arrow" size={17} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="lesson-card-grid">
          {filtered.map((topic) => (
            <article key={topic.id} className="lesson-card" data-tone={moduleColors.get(topic.moduleId)}>
              <Link href={`/learn/${topic.id}`} className="lesson-card-link" aria-labelledby={`lesson-${topic.id}`}>
                <div className="lesson-card-band">
                  <span className="study-card-icon"><Icon name={topic.contentState === "READY" ? "learn" : "roadmap"} /></span>
                  <span className="lesson-card-module">{topic.moduleTitle}</span>
                  {topic.bookmarked && <span title="Ditandai"><Icon name="bookmark" size={16} /><span className="sr-only">Ditandai</span></span>}
                </div>
                <div className="lesson-card-copy">
                  <h2 id={`lesson-${topic.id}`}>{topic.title}</h2>
                  {topic.summary && <p className="muted text-sm">{topic.summary}</p>}
                </div>
                <div className="lesson-card-footer">
                  <span className={topic.contentState === "OUTLINE" ? "badge-muted" : statusBadgeClass(topic.status)}>
                    {topic.contentState === "OUTLINE" ? "Outline" : STATUS_LABELS[topic.status]}
                  </span>
                  <Icon name="arrow" size={17} />
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
