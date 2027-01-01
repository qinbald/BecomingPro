"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { STATUS_OPTIONS } from "../../lib/learning/labels";
import { buildLearningPathData } from "../../lib/learning/path-map";
import { getProgress, type LearningStatus } from "../../lib/learning/progress";
import { LearningPathDiagram } from "../learning/learning-path-diagram";
import { ActionMenu } from "../ui/action-menu";
import { Icon } from "../ui/icons";
import { ConfirmDialog } from "../ui/confirm-dialog";

export type RoadmapOutcome = {
  id: string;
  topicId: string;
  text: string;
  checked: boolean;
  sortOrder: number;
};

export type RoadmapTopic = {
  id: string;
  moduleId: string;
  slug: string;
  title: string;
  summary: string;
  contentState: "OUTLINE" | "READY";
  status: LearningStatus;
  prerequisiteText: string | null;
  sortOrder: number;
  version: number;
  archivedAt: string | null;
  outcomes: RoadmapOutcome[];
};

export type RoadmapModule = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  sortOrder: number;
  archivedAt: string | null;
  topics: RoadmapTopic[];
};

export function RoadmapClient({
  epoch,
  initialModules,
  initialStatusFilter,
  initialModuleId,
  continueTopicId = null,
  recommendedTopicIds = [],
}: {
  epoch: string;
  initialModules: RoadmapModule[];
  initialStatusFilter: string;
  initialModuleId: string;
  continueTopicId?: string | null;
  recommendedTopicIds?: readonly string[];
}) {
  const [modules, setModules] = useState<RoadmapModule[]>(initialModules);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [showArchived, setShowArchived] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (initialModuleId) initial[initialModuleId] = true;
    else {
      const current = initialModules.find((module) => module.topics.some((topic) => topic.id === continueTopicId));
      const firstActive = current ?? initialModules.find((module) => !module.archivedAt);
      if (firstActive) initial[firstActive.id] = true;
    }
    return initial;
  });
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Add module form
  const [showAddModule, setShowAddModule] = useState(false);
  const [newModTitle, setNewModTitle] = useState("");
  const [newModSummary, setNewModSummary] = useState("");
  const [newModOrder, setNewModOrder] = useState("1500");

  // Edit module form
  const [editingModId, setEditingModId] = useState<string | null>(null);
  const [editModTitle, setEditModTitle] = useState("");
  const [editModSummary, setEditModSummary] = useState("");
  const [editModOrder, setEditModOrder] = useState("100");

  // Add topic form (per module)
  const [addingTopicModId, setAddingTopicModId] = useState<string | null>(null);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicSummary, setNewTopicSummary] = useState("");
  const [newTopicPrereq, setNewTopicPrereq] = useState("");

  // Confirm archive modal
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    run: () => Promise<void>;
  } | null>(null);

  async function apiMutate(url: string, method: "POST" | "PATCH" | "DELETE", body?: unknown) {
    const response = await fetch(url, {
      method,
      headers: {
        "X-NetPath-Epoch": epoch,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    const parsed = text ? JSON.parse(text) : null;
    if (!response.ok) {
      throw new Error(parsed?.error?.message ?? "Operasi gagal diproses.");
    }
    return parsed?.data;
  }

  async function handleAddModule(event: React.FormEvent) {
    event.preventDefault();
    setBusyId("add-module");
    setFeedback(null);
    try {
      const created = await apiMutate("/api/modules", "POST", {
        title: newModTitle,
        summary: newModSummary.trim() || null,
        sortOrder: Number(newModOrder) || 100,
      });
      setModules((prev) =>
        [...prev, { ...created, archivedAt: created.archivedAt ?? null, topics: [] }].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
        ),
      );
      setExpandedModules((prev) => ({ ...prev, [created.id]: true }));
      setNewModTitle("");
      setNewModSummary("");
      setShowAddModule(false);
      setFeedback({ kind: "ok", text: `Modul "${created.title}" ditambahkan.` });
    } catch (error) {
      setFeedback({ kind: "error", text: (error as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  function startEditModule(mod: RoadmapModule) {
    setEditingModId(mod.id);
    setEditModTitle(mod.title);
    setEditModSummary(mod.summary ?? "");
    setEditModOrder(String(mod.sortOrder));
  }

  async function handleSaveModule(modId: string, event: React.FormEvent) {
    event.preventDefault();
    setBusyId(modId);
    setFeedback(null);
    try {
      const updated = await apiMutate(`/api/modules/${modId}`, "PATCH", {
        title: editModTitle,
        summary: editModSummary.trim() || null,
        sortOrder: Number(editModOrder) || 100,
      });
      setModules((prev) =>
        prev
          .map((m) => (m.id === modId ? { ...m, ...updated } : m))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)),
      );
      setEditingModId(null);
      setFeedback({ kind: "ok", text: `Modul "${updated.title}" diperbarui.` });
    } catch (error) {
      setFeedback({ kind: "error", text: (error as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  async function toggleArchiveModule(mod: RoadmapModule) {
    const nextArchived = !mod.archivedAt;
    const execute = async () => {
      setBusyId(mod.id);
      setFeedback(null);
      try {
        const updated = await apiMutate(`/api/modules/${mod.id}`, "PATCH", { archived: nextArchived });
        setModules((prev) => prev.map((m) => (m.id === mod.id ? { ...m, archivedAt: updated.archivedAt } : m)));
        setFeedback({
          kind: "ok",
          text: nextArchived
            ? `Modul "${mod.title}" diarsipkan. Catatan dan referensi tetap dipertahankan.`
            : `Modul "${mod.title}" dipulihkan.`,
        });
      } catch (error) {
        setFeedback({ kind: "error", text: (error as Error).message });
      } finally {
        setBusyId(null);
        setConfirmState(null);
      }
    };

    if (nextArchived) {
      setConfirmState({
        title: `Arsipkan modul "${mod.title}"?`,
        description: "Seluruh topik di dalam modul ini akan dikecualikan dari progres dashboard. Catatan dan referensi tertaut tetap tersimpan aman.",
        confirmLabel: "Arsipkan Modul",
        run: execute,
      });
    } else {
      await execute();
    }
  }

  async function handleAddTopic(moduleId: string, event: React.FormEvent) {
    event.preventDefault();
    setBusyId(`add-topic-${moduleId}`);
    setFeedback(null);
    try {
      const created = await apiMutate("/api/topics", "POST", {
        moduleId,
        title: newTopicTitle,
        summary: newTopicSummary.trim(),
        prerequisiteText: newTopicPrereq.trim() || null,
      });
      const topicRow: RoadmapTopic = {
        id: created.id,
        moduleId: created.moduleId,
        slug: created.slug,
        title: created.title,
        summary: created.summary,
        contentState: created.contentState,
        status: created.status,
        prerequisiteText: created.prerequisiteText,
        sortOrder: created.sortOrder,
        version: created.version,
        archivedAt: created.archivedAt,
        outcomes: created.outcomes ?? [],
      };
      setModules((prev) =>
        prev.map((m) => (m.id === moduleId ? { ...m, topics: [...m.topics, topicRow] } : m)),
      );
      setNewTopicTitle("");
      setNewTopicSummary("");
      setNewTopicPrereq("");
      setAddingTopicModId(null);
      setFeedback({ kind: "ok", text: `Topik "${created.title}" ditambahkan sebagai Outline.` });
    } catch (error) {
      setFeedback({ kind: "error", text: (error as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(topic: RoadmapTopic, nextStatus: LearningStatus) {
    setBusyId(topic.id);
    setFeedback(null);
    try {
      const updated = await apiMutate(`/api/topics/${topic.id}`, "PATCH", {
        expectedVersion: topic.version,
        status: nextStatus,
      });
      setModules((prev) =>
        prev.map((m) =>
          m.id === topic.moduleId
            ? {
                ...m,
                topics: m.topics.map((t) =>
                  t.id === topic.id ? { ...t, status: updated.status, version: updated.version } : t,
                ),
              }
            : m,
        ),
      );
      setFeedback({ kind: "ok", text: `Status "${topic.title}" diperbarui.` });
    } catch (error) {
      setFeedback({ kind: "error", text: (error as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  async function handleArchiveTopic(topic: RoadmapTopic) {
    const nextArchived = !topic.archivedAt;
    const execute = async () => {
      setBusyId(topic.id);
      setFeedback(null);
      try {
        const updated = await apiMutate(`/api/topics/${topic.id}`, "PATCH", {
          expectedVersion: topic.version,
          archived: nextArchived,
        });
        setModules((prev) =>
          prev.map((m) =>
            m.id === topic.moduleId
              ? {
                  ...m,
                  topics: m.topics.map((t) =>
                    t.id === topic.id
                      ? { ...t, archivedAt: updated.archivedAt, version: updated.version }
                      : t,
                  ),
                }
              : m,
          ),
        );
        setFeedback({
          kind: "ok",
          text: nextArchived
            ? `Topik "${topic.title}" diarsipkan. Catatan dan referensi tetap dipertahankan.`
            : `Topik "${topic.title}" dipulihkan.`,
        });
      } catch (error) {
        setFeedback({ kind: "error", text: (error as Error).message });
      } finally {
        setBusyId(null);
        setConfirmState(null);
      }
    };

    if (nextArchived) {
      setConfirmState({
        title: `Arsipkan topik "${topic.title}"?`,
        description: "Topik akan dikecualikan dari hitungan progres aktif, tetapi catatan pribadi dan sumber belajar tertaut tidak dihapus.",
        confirmLabel: "Arsipkan Topik",
        run: execute,
      });
    } else {
      await execute();
    }
  }

  async function handleToggleOutcome(topic: RoadmapTopic, outcome: RoadmapOutcome) {
    setBusyId(outcome.id);
    setFeedback(null);
    try {
      const updated = await apiMutate(`/api/outcomes/${outcome.id}`, "PATCH", {
        checked: !outcome.checked,
      });
      setModules((prev) =>
        prev.map((m) =>
          m.id === topic.moduleId
            ? {
                ...m,
                topics: m.topics.map((t) =>
                  t.id === topic.id
                    ? {
                        ...t,
                        outcomes: t.outcomes.map((o) =>
                          o.id === outcome.id ? { ...o, checked: updated.checked } : o,
                        ),
                      }
                    : t,
                ),
              }
            : m,
        ),
      );
    } catch (error) {
      setFeedback({ kind: "error", text: (error as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  const needle = search.trim().toLocaleLowerCase("id");

  const learningPathData = useMemo(
    () =>
      buildLearningPathData(
        modules
          .filter((m) => !m.archivedAt)
          .map((m) => ({
            id: m.id,
            slug: m.slug,
            title: m.title,
            summary: m.summary,
            topics: m.topics
              .filter((t) => !t.archivedAt)
              .map((t) => ({
                id: t.id,
                moduleId: t.moduleId,
                slug: t.slug,
                title: t.title,
                summary: t.summary,
                contentState: t.contentState,
                status: t.status,
                prerequisiteText: t.prerequisiteText,
                outcomesDone: t.outcomes.filter((o) => o.checked).length,
                outcomesTotal: t.outcomes.length,
              })),
          })),
        recommendedTopicIds,
        continueTopicId,
      ),
    [modules, recommendedTopicIds, continueTopicId],
  );

  function focusModuleInList(moduleId: string) {
    setExpandedModules((prev) => ({ ...prev, [moduleId]: true }));
    const el = document.getElementById(`roadmap-mod-${moduleId}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const visibleModules = useMemo(() => {
    return modules
      .filter((mod) => showArchived || !mod.archivedAt)
      .map((mod) => {
        const filteredTopics = mod.topics.filter((topic) => {
          if (!showArchived && topic.archivedAt) return false;
          if (statusFilter && topic.status !== statusFilter) return false;
          if (needle && !topic.title.toLocaleLowerCase("id").includes(needle)) return false;
          return true;
        });
        return { mod, filteredTopics };
      })
      .filter(({ filteredTopics }) => !needle && !statusFilter ? true : filteredTopics.length > 0);
  }, [modules, showArchived, statusFilter, needle]);

  return (
    <div className="practice-workspace">
      {/* Filter & Add Module */}
      <section className="practice-card" aria-label="Filter roadmap">
        <div className="study-toolbar">
          <label className="field study-search-field">
            <Icon name="search" />
            <span className="sr-only">Cari judul topik</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Contoh: VLAN, ARP, subnet…"
            />
          </label>
          <details className="study-filter">
            <summary className="btn-secondary"><Icon name="filter" /> Filter{statusFilter || showArchived ? " aktif" : ""}</summary>
            <div className="study-filter-content">
          <label className="field">
            <span>Filter status</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">Semua status</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            <span>Tampilkan arsip</span>
          </label>
            </div>
          </details>
          <button
            type="button"
            className="icon-btn"
            aria-label={showAddModule ? "Tutup form modul" : "Tambah modul"}
            title={showAddModule ? "Tutup form modul" : "Tambah modul"}
            aria-expanded={showAddModule}
            onClick={() => setShowAddModule((v) => !v)}
          >
            <Icon name={showAddModule ? "close" : "plus"} />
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

        {showAddModule && (
          <form className="practice-note-form" onSubmit={handleAddModule}>
            <h3>Tambah Modul Baru</h3>
            <div className="form-grid">
              <label className="field">
                <span>Judul modul</span>
                <input type="text" value={newModTitle} onChange={(e) => setNewModTitle(e.target.value)} required maxLength={200} />
              </label>
              <label className="field">
                <span>Urutan (sortOrder)</span>
                <input type="number" min={0} max={1000000} value={newModOrder} onChange={(e) => setNewModOrder(e.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>Ringkasan (opsional)</span>
              <input type="text" value={newModSummary} onChange={(e) => setNewModSummary(e.target.value)} maxLength={1000} />
            </label>
            <div className="row-inline">
              <button type="submit" className="btn-primary" disabled={busyId === "add-module"}>Simpan Modul</button>
              <button type="button" className="btn-ghost" onClick={() => setShowAddModule(false)}>Batal</button>
            </div>
          </form>
        )}
      </section>

      <details className="practice-card study-disclosure">
        <summary><Icon name="roadmap" /> Peta alur belajar <Icon name="chevron" size={16} /></summary>
        <LearningPathDiagram
        data={learningPathData}
        defaultView="modules"
        onFocusModule={focusModuleInList}
      />
      </details>
      <p className="muted text-sm">Checklist dan status belajar dapat diperbarui secara mandiri.</p>

      {/* Module Accordions */}
      {visibleModules.length === 0 ? (
        <div className="empty-state">
          <p>Tidak ada modul atau topik yang sesuai filter saat ini.</p>
        </div>
      ) : (
        visibleModules.map(({ mod, filteredTopics }) => {
          const activeTopicsInMod = mod.archivedAt ? [] : mod.topics.filter((t) => !t.archivedAt);
          const progress = getProgress(activeTopicsInMod);
          const isOpen = Boolean(expandedModules[mod.id] || needle || statusFilter);

          return (
            <section key={mod.id} id={`roadmap-mod-${mod.id}`} className="practice-card roadmap-module-card" aria-labelledby={`mod-${mod.id}`}>
              <div className="row-between">
                <button
                  type="button"
                  className="roadmap-module-toggle"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedModules((prev) => ({ ...prev, [mod.id]: !isOpen }))}
                  style={{ textAlign: "left", flex: "1 1 16rem" }}
                >
                  <span className="study-card-icon"><Icon name="roadmap" /></span>
                  <strong id={`mod-${mod.id}`}>{mod.title}</strong> <Icon name="chevron" size={16} />
                  <span className="muted text-sm mono">
                    ({progress.understoodCount}/{progress.activeCount} dikuasai
                    {progress.progressPercent !== null ? ` · ${progress.progressPercent}%` : ""})
                  </span>
                  {mod.archivedAt && <span className="badge-amber" style={{ marginInlineStart: "0.5rem" }}>Terarsip</span>}
                </button>

                <ActionMenu label={`Opsi modul ${mod.title}`}>
                  {!mod.archivedAt && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setExpandedModules((prev) => ({ ...prev, [mod.id]: true }));
                        setAddingTopicModId((curr) => (curr === mod.id ? null : mod.id));
                      }}
                    >
                      + Topik
                    </button>
                  )}
                  <button type="button" className="btn-ghost" onClick={() => startEditModule(mod)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={busyId === mod.id}
                    onClick={() => void toggleArchiveModule(mod)}
                  >
                    {mod.archivedAt ? "Pulihkan" : "Arsipkan"}
                  </button>
                </ActionMenu>
              </div>

              {isOpen && mod.summary && <p className="muted text-sm">{mod.summary}</p>}
              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill" style={{ width: `${progress.progressPercent ?? 0}%` }} />
              </div>

              {editingModId === mod.id && (
                <form className="practice-note-form" onSubmit={(e) => handleSaveModule(mod.id, e)}>
                  <h4>Edit Modul</h4>
                  <div className="form-grid">
                    <label className="field">
                      <span>Judul</span>
                      <input type="text" value={editModTitle} onChange={(e) => setEditModTitle(e.target.value)} required maxLength={200} />
                    </label>
                    <label className="field">
                      <span>Urutan</span>
                      <input type="number" min={0} max={1000000} value={editModOrder} onChange={(e) => setEditModOrder(e.target.value)} />
                    </label>
                  </div>
                  <label className="field">
                    <span>Ringkasan</span>
                    <input type="text" value={editModSummary} onChange={(e) => setEditModSummary(e.target.value)} maxLength={1000} />
                  </label>
                  <div className="row-inline">
                    <button type="submit" className="btn-primary" disabled={busyId === mod.id}>Simpan</button>
                    <button type="button" className="btn-ghost" onClick={() => setEditingModId(null)}>Batal</button>
                  </div>
                </form>
              )}

              {addingTopicModId === mod.id && (
                <form className="practice-note-form" onSubmit={(e) => handleAddTopic(mod.id, e)}>
                  <h4>Tambah Topik ke {mod.title}</h4>
                  <div className="form-grid">
                    <label className="field">
                      <span>Judul topik</span>
                      <input type="text" value={newTopicTitle} onChange={(e) => setNewTopicTitle(e.target.value)} required maxLength={200} />
                    </label>
                    <label className="field">
                      <span>Prasyarat (opsional)</span>
                      <input type="text" value={newTopicPrereq} onChange={(e) => setNewTopicPrereq(e.target.value)} maxLength={1000} />
                    </label>
                  </div>
                  <label className="field">
                    <span>Ringkasan (opsional)</span>
                    <input type="text" value={newTopicSummary} onChange={(e) => setNewTopicSummary(e.target.value)} maxLength={1000} />
                  </label>
                  <div className="row-inline">
                    <button type="submit" className="btn-primary" disabled={busyId === `add-topic-${mod.id}`}>Simpan Topik</button>
                    <button type="button" className="btn-ghost" onClick={() => setAddingTopicModId(null)}>Batal</button>
                  </div>
                </form>
              )}

              {isOpen && (
                <div className="compact-list">
                  {filteredTopics.length === 0 ? (
                    <p className="muted text-sm">Belum ada topik pada modul ini.</p>
                  ) : (
                    filteredTopics.map((topic) => {
                      const effectivelyArchived = Boolean(topic.archivedAt || mod.archivedAt);
                      const checkedCount = topic.outcomes.filter((o) => o.checked).length;
                      const outcomesOpen = Boolean(expandedTopics[topic.id]);

                      return (
                        <div key={topic.id} className="topic-row">
                          <div className="row-between">
                            <div className="row-inline">
                              <Link href={`/learn/${topic.id}`} className="topic-row-title">
                                {topic.title}
                              </Link>
                              <span className={topic.contentState === "READY" ? "badge-info" : "badge-muted"}>
                                {topic.contentState === "READY" ? "Siap baca" : "Outline"}
                              </span>
                              {effectivelyArchived && <span className="badge-amber">Terarsip</span>}
                            </div>

                            <div className="row-inline">
                              <label className="sr-only" htmlFor={`status-${topic.id}`}>
                                Status {topic.title}
                              </label>
                              <select
                                id={`status-${topic.id}`}
                                className="status-select"
                                value={topic.status}
                                disabled={effectivelyArchived || busyId === topic.id}
                                onChange={(e) => void handleStatusChange(topic, e.target.value as LearningStatus)}
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                              </select>

                              {topic.outcomes.length > 0 && (
                                <button
                                  type="button"
                                  className="chip-btn"
                                  aria-expanded={outcomesOpen}
                                  onClick={() =>
                                    setExpandedTopics((prev) => ({ ...prev, [topic.id]: !outcomesOpen }))
                                  }
                                >
                                  Checklist {checkedCount}/{topic.outcomes.length}
                                </button>
                              )}

                              {!mod.archivedAt && (
                                <ActionMenu label={`Opsi topik ${topic.title}`}>
                                  {!topic.archivedAt && <Link href={`/learn/${topic.id}`}>Buka untuk menyunting</Link>}
                                  <button type="button" disabled={busyId === topic.id}
                                    onClick={() => void handleArchiveTopic(topic)}>
                                    {topic.archivedAt ? "Pulihkan" : "Arsipkan"}
                                  </button>
                                </ActionMenu>
                              )}
                            </div>
                          </div>

                          {topic.prerequisiteText && (
                            <p className="muted text-sm">Prasyarat: {topic.prerequisiteText}</p>
                          )}

                          {outcomesOpen && topic.outcomes.length > 0 && (
                            <div className="compact-list" style={{ paddingTop: "0.35rem" }}>
                              {topic.outcomes.map((outcome) => (
                                <label key={outcome.id} className="check-row">
                                  <input
                                    type="checkbox"
                                    checked={outcome.checked}
                                    disabled={effectivelyArchived || busyId === outcome.id}
                                    onChange={() => void handleToggleOutcome(topic, outcome)}
                                  />
                                  <span>{outcome.text}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </section>
          );
        })
      )}

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? ""}
        description={confirmState?.description ?? ""}
        confirmLabel={confirmState?.confirmLabel}
        danger
        busy={busyId !== null}
        onConfirm={() => {
          if (confirmState) void confirmState.run();
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
