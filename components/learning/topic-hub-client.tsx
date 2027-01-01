"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  formatIndonesianDate,
  RESOURCE_TYPE_LABELS,
  STATUS_OPTIONS,
} from "../../lib/learning/labels";
import type { LearningStatus } from "../../lib/learning/progress";
import type { SelfCheckItem } from "../../lib/learning/self-checks";
import { SafeMarkdown } from "../../lib/markdown/render";
import type { PracticeLink } from "../../lib/practice/helpers";
import { BUILTIN_DIAGRAM_KEYS, RESOURCE_TYPES, type BuiltinDiagramKey } from "../../lib/schemas/capture";
import { ActionMenu } from "../ui/action-menu";
import { ConfirmDialog } from "../ui/confirm-dialog";
import { Icon } from "../ui/icons";
import { BuiltinDiagram } from "./builtin-diagram";
import { ConceptExplorer } from "./concept-explorer";
import type { ConceptMap } from "../../lib/learning/concept-maps";
import { SelfCheckList } from "./self-check-list";

export type HubTab = "materi" | "visual" | "catatan" | "referensi" | "latihan" | "checklist";

export type HubOutcome = {
  id: string;
  topicId: string;
  text: string;
  checked: boolean;
  sortOrder: number;
};

export type HubIllustration = {
  id: string;
  topicId: string;
  title: string;
  alt: string;
  caption: string | null;
  kind: "BUILTIN" | "IMAGE" | "LINK";
  diagramKey: BuiltinDiagramKey | null;
  imageId: string | null;
  imageUrl: string | null;
  image: { id: string; originalName: string; mime: string; size: number; sha256: string } | null;
  externalUrl: string | null;
  source: string | null;
  sortOrder: number;
  origin: "BUILTIN" | "USER";
};

export type HubNoteSummary = {
  id: string;
  title: string;
  kind: "GENERAL" | "PRACTICE";
  tagText: string | null;
  pinned: boolean;
  updatedAt: string;
};

export type HubResourceSummary = {
  id: string;
  title: string;
  type: string;
  url: string | null;
  citation: string | null;
  notes: string | null;
  attribution: string | null;
  studyStatus: "SAVED" | "READ";
  origin: "BUILTIN" | "USER";
};

export type HubTopicData = {
  id: string;
  moduleId: string;
  slug: string;
  title: string;
  summary: string;
  bodyMarkdown: string;
  contentState: "OUTLINE" | "READY";
  status: LearningStatus;
  prerequisiteText: string | null;
  sortOrder: number;
  bookmarked: boolean;
  version: number;
  archivedAt: string | null;
  effectivelyArchived: boolean;
  module: { id: string; title: string; archivedAt: string | null };
  selfChecks: SelfCheckItem[];
  selfChecksInvalid: boolean;
  outcomes: HubOutcome[];
  illustrations: HubIllustration[];
  notes: HubNoteSummary[];
  resources: HubResourceSummary[];
};

const COMPANION_TITLES = {
  visual: "Visual",
  catatan: "Catatan",
  referensi: "Referensi",
  latihan: "Latihan",
  checklist: "Checklist kompetensi",
};

function splitLesson(markdown: string, heading: "Ilustrasi" | "Latihan"): { before: string; after: string } {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  let fenceChar: string | null = null;
  let seenHeading = false;
  const sectionHeading = new RegExp(`^##\\s+${heading}\\b`, "i");

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (fenceChar) {
      if (trimmed.startsWith(fenceChar)) fenceChar = null;
      continue;
    }
    if (trimmed.startsWith("```")) {
      fenceChar = "```";
      continue;
    }
    if (trimmed.startsWith("~~~")) {
      fenceChar = "~~~";
      continue;
    }

    const isSectionHeading = sectionHeading.test(trimmed);
    if (heading === "Ilustrasi" && isSectionHeading && !seenHeading) {
      seenHeading = true;
      continue;
    }

    if ((heading === "Latihan" && isSectionHeading) || (seenHeading && /^##\s+/.test(trimmed))) {
      return {
        before: lines.slice(0, i).join("\n"),
        after: lines.slice(i).join("\n"),
      };
    }
  }

  return { before: markdown, after: "" };
}

export function TopicHubClient({
  concept,
  epoch,
  timezone,
  initialTopic,
  initialTab,
  practiceLinks,
  relatedTopics,
}: {
  epoch: string;
  timezone: string;
  initialTopic: HubTopicData;
  concept: ConceptMap | "binary" | null;
  initialTab: HubTab;
  practiceLinks: PracticeLink[];
  relatedTopics: { id: string; title: string; contentState: string }[];
}) {
  const [topic, setTopic] = useState<HubTopicData>(initialTopic);
  const [selection, setSelection] = useState(concept === "binary" ? 192 : 0);
  const explorer = concept && (
    <ConceptExplorer concept={concept} value={selection} onChange={setSelection} />
  );
  const [tab, setTab] = useState<HubTab>(initialTab);
  const [panelExpanded, setPanelExpanded] = useState(false);
  const companionDialog = useRef<HTMLDialogElement>(null);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Lesson editor state
  const [editingLesson, setEditingLesson] = useState(false);
  const [editPreview, setEditPreview] = useState(false);
  const [draftTitle, setDraftTitle] = useState(initialTopic.title);
  const [draftSummary, setDraftSummary] = useState(initialTopic.summary);
  const [draftPrereq, setDraftPrereq] = useState(initialTopic.prerequisiteText ?? "");
  const [draftOrder, setDraftOrder] = useState(initialTopic.sortOrder);
  const [draftBody, setDraftBody] = useState(initialTopic.bodyMarkdown);
  const [draftState, setDraftState] = useState<"OUTLINE" | "READY">(initialTopic.contentState);
  const [lessonConflict, setLessonConflict] = useState(false);

  // Outcome quick add
  const [newOutcomeText, setNewOutcomeText] = useState("");

  // Visual add form
  const [showAddVisual, setShowAddVisual] = useState(false);
  const [visualKind, setVisualKind] = useState<"IMAGE" | "LINK" | "BUILTIN">("IMAGE");
  const [visualTitle, setVisualTitle] = useState("");
  const [visualAlt, setVisualAlt] = useState("");
  const [visualCaption, setVisualCaption] = useState("");
  const [visualSource, setVisualSource] = useState("");
  const [visualUrl, setVisualUrl] = useState("");
  const [visualDiagramKey, setVisualDiagramKey] = useState<BuiltinDiagramKey>("topology");
  const [visualFile, setVisualFile] = useState<File | null>(null);

  // Quick note form
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteKind, setNoteKind] = useState<"GENERAL" | "PRACTICE">("GENERAL");
  const [noteTag, setNoteTag] = useState("");

  // Quick resource form
  const [resTitle, setResTitle] = useState("");
  const [resType, setResType] = useState<(typeof RESOURCE_TYPES)[number]>("DOC");
  const [resUrl, setResUrl] = useState("");
  const [resCitation, setResCitation] = useState("");
  const [resNotes, setResNotes] = useState("");

  // Confirmation modal
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    run: () => Promise<void>;
  } | null>(null);

  // Persist last opened topic via dedicated POST (never on GET)
  useEffect(() => {
    if (topic.effectivelyArchived) return;
    void fetch(`/api/topics/${topic.id}/opened`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
      body: "{}",
    }).catch(() => {});
  }, [topic.id, topic.effectivelyArchived, epoch]);

  useEffect(() => {
    const dialog = companionDialog.current;
    if (tab !== "materi" && dialog && !dialog.open) dialog.showModal();
  }, [tab]);

  function selectTab(next: HubTab) {
    if (next === "materi") {
      companionDialog.current?.close();
      setPanelExpanded(false);
    }
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "materi") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    window.history.replaceState(null, "", url.toString());
  }

  async function patchTopic(payload: Record<string, unknown>, successMsg: string) {
    setBusy("topic");
    setFeedback(null);
    try {
      const response = await fetch(`/api/topics/${topic.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ expectedVersion: topic.version, ...payload }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 409 && json?.error?.code === "VERSION_CONFLICT") {
          setLessonConflict(true);
        }
        setFeedback({ kind: "error", text: json?.error?.message ?? "Perubahan topik gagal disimpan." });
        return null;
      }
      const updated = json.data as HubTopicData;
      setTopic(updated);
      setLessonConflict(false);
      setFeedback({ kind: "ok", text: successMsg });
      return updated;
    } catch {
      setFeedback({ kind: "error", text: "Koneksi ke server lokal gagal." });
      return null;
    } finally {
      setBusy(null);
    }
  }

  async function reloadLatestTopic() {
    setBusy("reload");
    try {
      const response = await fetch(`/api/topics/${topic.id}`);
      if (!response.ok) return;
      const json = await response.json();
      const fresh = json.data as HubTopicData;
      setTopic(fresh);
      setDraftTitle(fresh.title);
      setDraftSummary(fresh.summary);
      setDraftPrereq(fresh.prerequisiteText ?? "");
      setDraftOrder(fresh.sortOrder);
      setDraftBody(fresh.bodyMarkdown);
      setDraftState(fresh.contentState);
      setLessonConflict(false);
      setFeedback({ kind: "ok", text: "Versi terbaru topik telah dimuat." });
    } finally {
      setBusy(null);
    }
  }

  async function handleSaveLesson(event?: React.FormEvent) {
    event?.preventDefault();
    const updated = await patchTopic(
      {
        title: draftTitle,
        summary: draftSummary,
        prerequisiteText: draftPrereq.trim() || null,
        sortOrder: draftOrder,
        bodyMarkdown: draftBody,
        contentState: draftState,
      },
      "Materi topik tersimpan.",
    );
    if (updated) {
      setEditingLesson(false);
      setEditPreview(false);
    }
  }

  async function handleToggleOutcome(outcome: HubOutcome) {
    setBusy(outcome.id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/outcomes/${outcome.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ checked: !outcome.checked }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Checklist gagal diperbarui." });
        return;
      }
      setTopic((prev) => ({
        ...prev,
        outcomes: prev.outcomes.map((o) => (o.id === outcome.id ? { ...o, checked: json.data.checked } : o)),
      }));
    } finally {
      setBusy(null);
    }
  }

  async function handleAddOutcome(event: React.FormEvent) {
    event.preventDefault();
    if (!newOutcomeText.trim()) return;
    setBusy("add-outcome");
    setFeedback(null);
    try {
      const response = await fetch(`/api/topics/${topic.id}/outcomes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ text: newOutcomeText }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Gagal menambah butir checklist." });
        return;
      }
      setTopic((prev) => ({ ...prev, outcomes: [...prev.outcomes, json.data] }));
      setNewOutcomeText("");
      setFeedback({ kind: "ok", text: "Butir checklist ditambahkan." });
    } finally {
      setBusy(null);
    }
  }

  function requestDeleteOutcome(outcome: HubOutcome) {
    setConfirmDialog({
      title: "Hapus butir checklist?",
      description: `Butir "${outcome.text}" akan dihapus dari topik ini. Materi dan catatan tetap utuh.`,
      confirmLabel: "Hapus Butir",
      run: async () => {
        setBusy(outcome.id);
        try {
          const response = await fetch(`/api/outcomes/${outcome.id}`, {
            method: "DELETE",
            headers: { "X-NetPath-Epoch": epoch },
          });
          if (!response.ok) {
            const json = await response.json().catch(() => null);
            setFeedback({ kind: "error", text: json?.error?.message ?? "Gagal menghapus butir." });
            return;
          }
          setTopic((prev) => ({ ...prev, outcomes: prev.outcomes.filter((o) => o.id !== outcome.id) }));
          setFeedback({ kind: "ok", text: "Butir checklist dihapus." });
        } finally {
          setBusy(null);
          setConfirmDialog(null);
        }
      },
    });
  }

  async function handleAddVisual(event: React.FormEvent) {
    event.preventDefault();
    setBusy("add-visual");
    setFeedback(null);
    try {
      let response: Response;
      if (visualKind === "IMAGE") {
        if (!visualFile) {
          setFeedback({ kind: "error", text: "Pilih berkas gambar PNG, JPEG, atau WebP terlebih dahulu." });
          return;
        }
        const form = new FormData();
        form.set("kind", "IMAGE");
        form.set("title", visualTitle);
        form.set("alt", visualAlt);
        if (visualCaption.trim()) form.set("caption", visualCaption);
        if (visualSource.trim()) form.set("source", visualSource);
        form.set("file", visualFile);
        response = await fetch(`/api/topics/${topic.id}/illustrations`, {
          method: "POST",
          headers: { "X-NetPath-Epoch": epoch },
          body: form,
        });
      } else {
        const body = visualKind === "BUILTIN"
          ? {
              kind: "BUILTIN",
              diagramKey: visualDiagramKey,
              title: visualTitle,
              alt: visualAlt,
              caption: visualCaption.trim() || null,
              source: visualSource.trim() || null,
            }
          : {
              kind: "LINK",
              externalUrl: visualUrl,
              title: visualTitle,
              alt: visualAlt,
              caption: visualCaption.trim() || null,
              source: visualSource.trim() || null,
            };
        response = await fetch(`/api/topics/${topic.id}/illustrations`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
          body: JSON.stringify(body),
        });
      }

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Ilustrasi gagal ditambahkan." });
        return;
      }
      setTopic((prev) => ({ ...prev, illustrations: [...prev.illustrations, json.data] }));
      setVisualTitle("");
      setVisualAlt("");
      setVisualCaption("");
      setVisualSource("");
      setVisualUrl("");
      setVisualFile(null);
      setShowAddVisual(false);
      setFeedback({ kind: "ok", text: `Ilustrasi "${json.data.title}" ditambahkan.` });
    } finally {
      setBusy(null);
    }
  }

  function requestDeleteVisual(item: HubIllustration) {
    setConfirmDialog({
      title: `Hapus ilustrasi "${item.title}"?`,
      description: item.kind === "IMAGE"
        ? "Ilustrasi dan berkas gambar lokal yang tidak dirujuk ilustrasi lain akan dihapus secara atomik."
        : "Ilustrasi ini akan dilepas dari topik.",
      confirmLabel: "Hapus Ilustrasi",
      run: async () => {
        setBusy(item.id);
        try {
          const response = await fetch(`/api/illustrations/${item.id}`, {
            method: "DELETE",
            headers: { "X-NetPath-Epoch": epoch },
          });
          if (!response.ok) {
            const json = await response.json().catch(() => null);
            setFeedback({ kind: "error", text: json?.error?.message ?? "Gagal menghapus ilustrasi." });
            return;
          }
          setTopic((prev) => ({
            ...prev,
            illustrations: prev.illustrations.filter((il) => il.id !== item.id),
          }));
          setFeedback({ kind: "ok", text: "Ilustrasi dihapus." });
        } finally {
          setBusy(null);
          setConfirmDialog(null);
        }
      },
    });
  }

  async function handleQuickAddNote(event: React.FormEvent) {
    event.preventDefault();
    setBusy("add-note");
    setFeedback(null);
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({
          title: noteTitle,
          bodyMarkdown: noteBody,
          kind: noteKind,
          tagText: noteTag.trim() || null,
          topicId: topic.id,
        }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Catatan gagal disimpan." });
        return;
      }
      setTopic((prev) => ({ ...prev, notes: [json.data, ...prev.notes] }));
      setNoteTitle("");
      setNoteBody("");
      setNoteTag("");
      setFeedback({ kind: "ok", text: "Catatan ditambahkan untuk topik ini (tidak mengubah status belajar)." });
    } finally {
      setBusy(null);
    }
  }

  async function handleQuickAddResource(event: React.FormEvent) {
    event.preventDefault();
    setBusy("add-resource");
    setFeedback(null);
    try {
      const response = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({
          title: resTitle,
          type: resType,
          url: resUrl.trim() || null,
          citation: resCitation.trim() || null,
          notes: resNotes.trim() || null,
          topicId: topic.id,
        }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) {
        setFeedback({ kind: "error", text: json?.error?.message ?? "Referensi gagal ditambahkan." });
        return;
      }
      setTopic((prev) => ({ ...prev, resources: [json.data, ...prev.resources] }));
      setResTitle("");
      setResUrl("");
      setResCitation("");
      setResNotes("");
      setFeedback({ kind: "ok", text: "Referensi ditambahkan ke topik ini." });
    } finally {
      setBusy(null);
    }
  }

  async function handleToggleResourceRead(res: HubResourceSummary) {
    setBusy(res.id);
    try {
      const nextStatus = res.studyStatus === "READ" ? "SAVED" : "READ";
      const response = await fetch(`/api/resources/${res.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-NetPath-Epoch": epoch },
        body: JSON.stringify({ studyStatus: nextStatus }),
      });
      if (!response.ok) return;
      const json = await response.json();
      setTopic((prev) => ({
        ...prev,
        resources: prev.resources.map((item) => (item.id === res.id ? { ...item, studyStatus: json.data.studyStatus } : item)),
      }));
    } finally {
      setBusy(null);
    }
  }

  function openLessonEditor() {
    if (editingLesson) return;
    setDraftTitle(topic.title);
    setDraftSummary(topic.summary);
    setDraftPrereq(topic.prerequisiteText ?? "");
    setDraftOrder(topic.sortOrder);
    setDraftBody(topic.bodyMarkdown);
    setDraftState(topic.contentState);
    setLessonConflict(false);
    setEditingLesson(true);
  }

  const primaryBuiltin = topic.illustrations.find(
    (item): item is HubIllustration & { diagramKey: BuiltinDiagramKey } =>
      item.kind === "BUILTIN" && item.diagramKey !== null,
  );
  const illustrationSection = primaryBuiltin ? splitLesson(topic.bodyMarkdown, "Ilustrasi") : null;
  const beforeDiagram = illustrationSection?.after ? illustrationSection.before : "";
  const mainLesson = illustrationSection?.after || topic.bodyMarkdown;
  const lessonBody = practiceLinks.length ? splitLesson(mainLesson, "Latihan") : { before: mainLesson, after: "" };

  const confirmation = (
    <ConfirmDialog
        open={confirmDialog !== null}
        title={confirmDialog?.title ?? ""}
        description={confirmDialog?.description ?? ""}
        confirmLabel={confirmDialog?.confirmLabel}
        danger
        busy={busy !== null}
        onConfirm={() => {
          if (confirmDialog) void confirmDialog.run();
        }}
        onCancel={() => setConfirmDialog(null)}
      />
  );
  const feedbackMessage = feedback ? (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          aria-live="polite"
          className={feedback.kind === "error" ? "alert-error" : "explanation-box"}
        >
          {feedback.text}
        </div>
      ) : null;

  return (
    <div className="practice-workspace study-topic">
      <div className="page-header lesson-header">
        <p className="muted text-sm">
          <Link href={`/roadmap?moduleId=${topic.moduleId}`} className="md-link">Roadmap</Link> › {topic.module.title}
        </p>
        <div className="row-between" style={{ marginTop: "0.25rem" }}>
          <div className="topic-title-row">
            <h1>{topic.title}</h1>
            <span className={topic.contentState === "READY" ? "badge-info" : "badge-muted"}>
              {topic.contentState === "READY" ? "Siap baca" : "Outline"}
            </span>
          </div>

          <div className="row-inline">
            <label htmlFor="topic-status-select" className="sr-only">Status belajar topik</label>
            <select
              id="topic-status-select"
              className="status-select"
              value={topic.status}
              disabled={topic.effectivelyArchived || busy === "topic"}
              onChange={(e) => void patchTopic({ status: e.target.value }, "Status belajar diperbarui.")}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <ActionMenu label="Opsi topik">
              {!topic.effectivelyArchived && (
                <button type="button" onClick={openLessonEditor}>
                  <Icon name="notes" /> Edit Materi
                </button>
              )}
            <button
              type="button"
              aria-pressed={topic.bookmarked}
              disabled={topic.effectivelyArchived || busy === "topic"}
              onClick={() =>
                void patchTopic(
                  { bookmarked: !topic.bookmarked },
                  topic.bookmarked ? "Bookmark dihapus." : "Topik ditandai bookmark.",
                )
              }
            >
              <Icon name="bookmark" /> {topic.bookmarked ? "Hapus bookmark" : "Bookmark"}
            </button>

            {!topic.module.archivedAt && (
              <button
                type="button"
                disabled={busy === "topic"}
                onClick={() => {
                  if (topic.archivedAt) {
                    void patchTopic({ archived: false }, "Topik dipulihkan.");
                  } else {
                    setConfirmDialog({
                      title: `Arsipkan topik "${topic.title}"?`,
                      description: "Topik akan dikecualikan dari progres aktif. Catatan dan referensi tertaut tetap tersimpan aman.",
                      confirmLabel: "Arsipkan Topik",
                      run: async () => {
                        await patchTopic({ archived: true }, "Topik diarsipkan.");
                        setConfirmDialog(null);
                      },
                    });
                  }
                }}
              >
                <Icon name="archive" /> {topic.archivedAt ? "Pulihkan Topik" : "Arsipkan"}
              </button>
            )}

            </ActionMenu>
          </div>
        </div>
        {topic.summary && <p className="muted">{topic.summary}</p>}
        {topic.prerequisiteText && <p className="lesson-prerequisite text-sm"><strong>Prasyarat</strong> {topic.prerequisiteText}</p>}
      </div>

      {topic.effectivelyArchived && (
        <div className="alert-error" role="note">
          Topik atau modul induknya sedang berada di arsip (tampilan baca saja). Pulihkan terlebih dahulu untuk menyunting.
        </div>
      )}

      {tab === "materi" && feedbackMessage}

      <div className="topic-companion-actions" role="group" aria-label="Pendamping materi">
        <button type="button" className="study-chip" aria-haspopup="dialog" onClick={() => selectTab("checklist")}>
          <Icon name="check" size={17} /> Checklist
          {topic.outcomes.length > 0 && <small>{topic.outcomes.filter((outcome) => outcome.checked).length}/{topic.outcomes.length}</small>}
        </button>
        <button type="button" className="study-chip" aria-haspopup="dialog" onClick={() => selectTab("catatan")}>
          <Icon name="notes" size={17} /> Catatan
        </button>
        <button type="button" className="study-chip" aria-haspopup="dialog" onClick={() => selectTab("referensi")}>
          <Icon name="resources" size={17} /> Referensi
        </button>
        {(concept || topic.illustrations.length > 0 || !topic.effectivelyArchived) && (
          <button type="button" className="study-chip" aria-haspopup="dialog" onClick={() => selectTab("visual")}>
            <Icon name="visual" size={17} /> Visual
          </button>
        )}
      </div>

      <section className="practice-card reading-width lesson-reading-card" aria-labelledby="materi-heading">
        <h2 id="materi-heading">{editingLesson ? "Edit materi" : "Naskah materi"}</h2>

              {editingLesson ? (
                <form
                  className="practice-section"
                  onSubmit={handleSaveLesson}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                      e.preventDefault();
                      if (e.currentTarget.reportValidity()) void handleSaveLesson();
                    }
                  }}
                >
                  {lessonConflict && (
                    <div className="alert-error" role="alert">
                      <p>Topik telah berubah di tab lain (409). Draf Anda masih utuh di editor.</p>
                      <div className="row-inline" style={{ marginTop: "0.5rem" }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => void navigator.clipboard?.writeText(draftBody)}
                        >
                          Salin Draf Saya
                        </button>
                        <button type="button" className="btn-primary" onClick={() => void reloadLatestTopic()}>
                          Muat Versi Terbaru
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="form-grid">
                    <label className="field">
                      <span>Judul topik</span>
                      <input type="text" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} required maxLength={200} />
                    </label>
                    <label className="field">
                      <span>Status naskah</span>
                      <select value={draftState} onChange={(e) => setDraftState(e.target.value as "OUTLINE" | "READY")}>
                        <option value="OUTLINE">Outline (kerangka)</option>
                        <option value="READY">Siap baca (READY)</option>
                      </select>
                    </label>
                  </div>

                  <label className="field">
                    <span>Ringkasan</span>
                    <input type="text" value={draftSummary} onChange={(e) => setDraftSummary(e.target.value)} maxLength={1000} />
                  </label>

                  <label className="field">
                    <span>Prasyarat (opsional)</span>
                    <input type="text" value={draftPrereq} onChange={(e) => setDraftPrereq(e.target.value)} maxLength={1000} />
                  </label>

                  <label className="field">
                    <span>Urutan di modul</span>
                    <input type="number" required min={0} max={1000000} value={Number.isNaN(draftOrder) ? "" : draftOrder}
                      onChange={(event) => setDraftOrder(event.target.valueAsNumber)} />
                  </label>

                  <div className="segmented" role="tablist" aria-label="Mode editor materi">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={!editPreview}
                      className={!editPreview ? "seg-btn active" : "seg-btn"}
                      onClick={() => setEditPreview(false)}
                    >
                      Tulis Markdown
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={editPreview}
                      className={editPreview ? "seg-btn active" : "seg-btn"}
                      onClick={() => setEditPreview(true)}
                    >
                      Pratinjau Aman
                    </button>
                  </div>

                  {editPreview ? (
                    <div className="explanation-box">
                      <SafeMarkdown content={draftBody} />
                    </div>
                  ) : (
                    <label className="field">
                      <span>Isi materi (Markdown; HTML mentah dinonaktifkan)</span>
                      <textarea rows={14} value={draftBody} onChange={(e) => setDraftBody(e.target.value)} />
                    </label>
                  )}

                  <div className="row-inline">
                    <button type="submit" className="btn-primary" disabled={busy === "topic"}>
                      {busy === "topic" ? "Menyimpan…" : "Simpan Materi (Ctrl+S)"}
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => setEditingLesson(false)}>
                      Batal
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {topic.contentState === "OUTLINE" && (
                    <p className="muted text-sm">
                      Materi ini berstatus <strong>Outline</strong> (kerangka belajar awal, belum pelajaran lengkap).
                    </p>
                  )}
                  {!primaryBuiltin && explorer}
                  {beforeDiagram && <SafeMarkdown content={beforeDiagram} />}
                  {primaryBuiltin && beforeDiagram && (
                    <div className="embedded-diagram-wrap">
                      <BuiltinDiagram
                        diagramKey={primaryBuiltin.diagramKey}
                        topicSlug={topic.slug}
                        title={primaryBuiltin.title}
                        alt={primaryBuiltin.alt}
                        caption={primaryBuiltin.caption}
                        source={primaryBuiltin.source}
                        compact
                        onOpenVisualTab={() => selectTab("visual")}
                      />
                    </div>
                  )}
                  {lessonBody.before && <SafeMarkdown content={lessonBody.before} />}
                  {practiceLinks.length > 0 && (
                    <section className="lesson-practice-card" id="latihan-materi" aria-label="Latihan terkait">
                      <span className="study-card-icon"><Icon name="practice" /></span>
                      <div>
                        <h3>Coba latihan</h3>
                        {practiceLinks.map((link) => (
                          <Link key={link.href} href={link.href} className="study-text-link">
                            {link.label} <Icon name="arrow" size={15} />
                          </Link>
                        ))}
                      </div>
                    </section>
                  )}
                  {lessonBody.after && <SafeMarkdown content={lessonBody.after} />}
                  {primaryBuiltin && !beforeDiagram && (
                    <BuiltinDiagram diagramKey={primaryBuiltin.diagramKey} topicSlug={topic.slug} title={primaryBuiltin.title}
                      alt={primaryBuiltin.alt} caption={primaryBuiltin.caption} compact onOpenVisualTab={() => selectTab("visual")} />
                  )}
                  {tab !== "latihan" && (topic.selfChecks.length > 0 || topic.selfChecksInvalid) && (
                    <SelfCheckList items={topic.selfChecks} invalid={topic.selfChecksInvalid} />
                  )}
                </>
              )}
      </section>

      {relatedTopics.length > 0 && (
        <details className="practice-card study-disclosure reading-width">
          <summary><Icon name="learn" /> Topik lain di modul ini <Icon name="chevron" size={16} /></summary>
          <ul className="compact-list">
            {relatedTopics.map((related) => (
              <li key={related.id}><Link href={`/learn/${related.id}`} className="topic-row-title text-sm">{related.title}</Link></li>
            ))}
          </ul>
        </details>
      )}

      <dialog
        ref={companionDialog}
        className="lesson-dialog"
        data-panel={tab}
        data-expanded={panelExpanded}
        aria-labelledby="companion-title"
        onCancel={(event) => { event.preventDefault(); selectTab("materi"); }}
        onClick={(event) => { if (event.target === event.currentTarget) selectTab("materi"); }}
      >
        {tab !== "materi" && (
          <div className="lesson-dialog-content">
            <header className="lesson-dialog-header">
              <h2 id="companion-title">{COMPANION_TITLES[tab]}</h2>
              <div className="lesson-dialog-actions">
                <button type="button" className="btn-secondary" onClick={() => setPanelExpanded((expanded) => !expanded)}>
                  <Icon name={panelExpanded ? "collapse" : "expand"} size={17} />
                  {panelExpanded ? "Kecilkan panel" : "Layar penuh"}
                </button>
                <button type="button" className="icon-btn" aria-label="Tutup panel materi"
                  onClick={() => selectTab("materi")}><Icon name="close" /></button>
              </div>
            </header>
            <div className="lesson-dialog-body">
              {feedbackMessage}
              {confirmation}
          {tab === "visual" && (
            <section className="practice-card" aria-labelledby="visual-heading">
              <div className="row-between">
                <div>
                  <h2 id="visual-heading">Ilustrasi &amp; Diagram Topik</h2>
                  <p className="muted text-sm">
                    Eksplorasi diagram interaktif, unggah berkas PNG/JPEG/WebP, atau simpan tautan visual eksternal.
                  </p>
                </div>
                {!topic.effectivelyArchived && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setShowAddVisual((v) => !v)}
                  >
                    {showAddVisual ? "Tutup Form" : "+ Tambah Ilustrasi"}
                  </button>
                )}
              </div>

              {showAddVisual && (
                <form className="practice-note-form" onSubmit={handleAddVisual}>
                  <h3>Tambah Ilustrasi Baru</h3>
                  <div className="form-grid">
                    <label className="field">
                      <span>Tipe ilustrasi</span>
                      <select value={visualKind} onChange={(e) => setVisualKind(e.target.value as "IMAGE" | "LINK" | "BUILTIN")}>
                        <option value="IMAGE">Gambar lokal (PNG/JPEG/WebP, maks 5 MiB)</option>
                        <option value="BUILTIN">Diagram bawaan NetPath</option>
                        <option value="LINK">Tautan visual eksternal (http/https)</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>Judul ilustrasi</span>
                      <input type="text" value={visualTitle} onChange={(e) => setVisualTitle(e.target.value)} required maxLength={200} />
                    </label>
                  </div>

                  <label className="field">
                    <span>Alternatif teks (wajib untuk aksesibilitas)</span>
                    <input type="text" value={visualAlt} onChange={(e) => setVisualAlt(e.target.value)} required maxLength={500} />
                  </label>

                  {visualKind === "IMAGE" && (
                    <label className="field">
                      <span>Berkas gambar (PNG, JPEG, atau WebP; maks 5 MiB)</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => setVisualFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                  )}

                  {visualKind === "BUILTIN" && (
                    <label className="field">
                      <span>Pilih diagram bawaan</span>
                      <select value={visualDiagramKey} onChange={(e) => setVisualDiagramKey(e.target.value as BuiltinDiagramKey)}>
                        {BUILTIN_DIAGRAM_KEYS.map((key) => (
                          <option key={key} value={key}>{key}</option>
                        ))}
                      </select>
                    </label>
                  )}

                  {visualKind === "LINK" && (
                    <label className="field">
                      <span>URL eksternal (http/https)</span>
                      <input
                        type="url"
                        value={visualUrl}
                        onChange={(e) => setVisualUrl(e.target.value)}
                        required
                        placeholder="https://www.cisco.com/..."
                      />
                    </label>
                  )}

                  <div className="form-grid">
                    <label className="field">
                      <span>Keterangan / caption (opsional)</span>
                      <input type="text" value={visualCaption} onChange={(e) => setVisualCaption(e.target.value)} maxLength={1000} />
                    </label>
                    <label className="field">
                      <span>Sumber / atribusi (opsional)</span>
                      <input type="text" value={visualSource} onChange={(e) => setVisualSource(e.target.value)} maxLength={500} />
                    </label>
                  </div>

                  <div className="row-inline">
                    <button type="submit" className="btn-primary" disabled={busy === "add-visual"}>
                      {busy === "add-visual" ? "Mengunggah…" : "Simpan Ilustrasi"}
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => setShowAddVisual(false)}>Batal</button>
                  </div>
                </form>
              )}

              {explorer}
              {topic.illustrations.length === 0 ? concept ? null : (
                <div className="empty-state">
                  <p className="muted text-sm">Belum ada ilustrasi khusus untuk topik ini.</p>
                </div>
              ) : (
                <div className="practice-section">
                  {topic.illustrations.map((item) => (
                    <div key={item.id} className="practice-section">
                      {item.kind === "BUILTIN" && item.diagramKey ? (
                        <BuiltinDiagram
                          diagramKey={item.diagramKey}
                          topicSlug={topic.slug}
                          title={item.title}
                          alt={item.alt}
                          caption={item.caption}
                          source={item.source}
                        />
                      ) : item.kind === "IMAGE" && item.imageUrl ? (
                        <figure className="diagram-card">
                          <div className="diagram-card-head">
                            <div>
                              <span className="badge-ok">Gambar Lokal</span>
                              <h4>{item.title}</h4>
                            </div>
                            {item.image && (
                              <span className="mono text-sm muted">
                                {item.image.mime} · {(item.image.size / 1024).toFixed(1)} KiB
                              </span>
                            )}
                          </div>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.imageUrl} alt={item.alt} className="visual-image" loading="lazy" />
                          <figcaption className="diagram-meta">
                            <p className="text-sm"><strong>Alternatif teks:</strong> {item.alt}</p>
                            {item.caption && <p className="muted text-sm">{item.caption}</p>}
                            {item.source && <p className="muted text-sm">Sumber: {item.source}</p>}
                          </figcaption>
                        </figure>
                      ) : (
                        <div className="diagram-card">
                          <div className="diagram-card-head">
                            <div>
                              <span className="badge-muted">Tautan Eksternal</span>
                              <h4>{item.title}</h4>
                            </div>
                          </div>
                          <p className="text-sm">{item.alt}</p>
                          {item.externalUrl && (
                            <p>
                              <a href={item.externalUrl} target="_blank" rel="noopener noreferrer" className="md-link">
                                Buka referensi visual eksternal ↗
                              </a>
                            </p>
                          )}
                          {item.caption && <p className="muted text-sm">{item.caption}</p>}
                          {item.source && <p className="muted text-sm">Sumber: {item.source}</p>}
                        </div>
                      )}

                      {!topic.effectivelyArchived && (
                        <div className="row-inline">
                          <button
                            type="button"
                            className="btn-ghost"
                            disabled={busy === item.id}
                            onClick={() => requestDeleteVisual(item)}
                          >
                            Hapus Ilustrasi
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "catatan" && (
            <section className="practice-card" aria-labelledby="topic-notes-heading">
              <div className="row-between">
                <h2 id="topic-notes-heading">Catatan Topik Ini</h2>
                <Link href="/notes" className="md-link text-sm">Buka semua catatan</Link>
              </div>

              {!topic.effectivelyArchived && (
                <form className="practice-note-form" onSubmit={handleQuickAddNote}>
                  <h3>Tambah Catatan Cepat</h3>
                  <div className="form-grid">
                    <label className="field">
                      <span>Judul catatan</span>
                      <input type="text" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} required maxLength={200} />
                    </label>
                    <label className="field">
                      <span>Tipe catatan</span>
                      <select value={noteKind} onChange={(e) => setNoteKind(e.target.value as "GENERAL" | "PRACTICE")}>
                        <option value="GENERAL">Umum (ringkasan / belum paham / troubleshooting)</option>
                        <option value="PRACTICE">Latihan (PRACTICE)</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>Tag (opsional)</span>
                      <input type="text" value={noteTag} onChange={(e) => setNoteTag(e.target.value)} placeholder="ringkasan, troubleshooting" />
                    </label>
                  </div>
                  <label className="field">
                    <span>Isi catatan (Markdown)</span>
                    <textarea rows={4} value={noteBody} onChange={(e) => setNoteBody(e.target.value)} />
                  </label>
                  <div>
                    <button type="submit" className="btn-primary" disabled={busy === "add-note"}>
                      Simpan Catatan
                    </button>
                  </div>
                </form>
              )}

              {topic.notes.length === 0 ? (
                <div className="empty-state">
                  <p className="muted text-sm">Belum ada catatan tertaut pada topik ini.</p>
                </div>
              ) : (
                <ul className="compact-list">
                  {topic.notes.map((note) => (
                    <li key={note.id} className="topic-row">
                      <div className="row-between">
                        <Link href={`/notes?id=${note.id}`} className="topic-row-title">
                          {note.pinned ? "📌 " : ""}{note.title}
                        </Link>
                        <span className="badge-muted">
                          {note.kind === "PRACTICE" ? "Latihan" : "Umum"}
                        </span>
                      </div>
                      <p className="muted text-sm">
                        {note.tagText ? `Tag: ${note.tagText} · ` : ""}
                        Diperbarui {formatIndonesianDate(note.updatedAt, timezone)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "referensi" && (
            <section className="practice-card" aria-labelledby="topic-res-heading">
              <div className="row-between">
                <h2 id="topic-res-heading">Referensi Topik Ini</h2>
                <Link href="/resources" className="md-link text-sm">Lihat semua referensi</Link>
              </div>

              {!topic.effectivelyArchived && (
                <form className="practice-note-form" onSubmit={handleQuickAddResource}>
                  <h3>Tambah Referensi untuk Topik Ini</h3>
                  <div className="form-grid">
                    <label className="field">
                      <span>Judul sumber</span>
                      <input type="text" value={resTitle} onChange={(e) => setResTitle(e.target.value)} required maxLength={200} />
                    </label>
                    <label className="field">
                      <span>Kategori</span>
                      <select value={resType} onChange={(e) => setResType(e.target.value as (typeof RESOURCE_TYPES)[number])}>
                        {RESOURCE_TYPES.map((t) => (
                          <option key={t} value={t}>{RESOURCE_TYPE_LABELS[t] ?? t}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="form-grid">
                    <label className="field">
                      <span>URL (http/https)</span>
                      <input type="url" value={resUrl} onChange={(e) => setResUrl(e.target.value)} placeholder="https://www.rfc-editor.org/..." />
                    </label>
                    <label className="field">
                      <span>Sitasi (wajib jika tanpa URL)</span>
                      <input type="text" value={resCitation} onChange={(e) => setResCitation(e.target.value)} placeholder="Judul buku / bab" />
                    </label>
                  </div>
                  <label className="field">
                    <span>Catatan pribadi (opsional)</span>
                    <input type="text" value={resNotes} onChange={(e) => setResNotes(e.target.value)} />
                  </label>
                  <div>
                    <button type="submit" className="btn-primary" disabled={busy === "add-resource"}>
                      Simpan Referensi
                    </button>
                  </div>
                </form>
              )}

              {topic.resources.length === 0 ? (
                <div className="empty-state">
                  <p className="muted text-sm">
                    Belum ada referensi khusus pada topik ini. Rujukan RFC/vendor resmi juga tersedia pada tab Materi (bagian Sumber) dan halaman Referensi.
                  </p>
                </div>
              ) : (
                <ul className="compact-list">
                  {topic.resources.map((res) => (
                    <li key={res.id} className="topic-row">
                      <div className="row-between">
                        <div className="row-inline">
                          <strong>{res.title}</strong>
                          <span className="badge-muted">{RESOURCE_TYPE_LABELS[res.type] ?? res.type}</span>
                          <span className={res.studyStatus === "READ" ? "badge-ok" : "badge-muted"}>
                            {res.studyStatus === "READ" ? "Sudah dibaca" : "Disimpan"}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="chip-btn"
                          disabled={busy === res.id}
                          onClick={() => void handleToggleResourceRead(res)}
                        >
                          {res.studyStatus === "READ" ? "Tandai Belum Dibaca" : "Tandai Sudah Dibaca"}
                        </button>
                      </div>
                      {res.url && (
                        <p>
                          <a href={res.url} target="_blank" rel="noopener noreferrer" className="md-link text-sm">
                            {res.url} ↗
                          </a>
                        </p>
                      )}
                      {res.citation && <p className="muted text-sm">Sitasi: {res.citation}</p>}
                      {res.notes && <p className="muted text-sm">{res.notes}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "latihan" && (
            <div className="practice-workspace">
              {practiceLinks.length > 0 && (
                <section aria-labelledby="practice-links-heading" className="practice-card">
                  <h2 id="practice-links-heading">Simulasi &amp; Lab Interaktif Terkait</h2>
                  <div className="practice-link-grid">
                    {practiceLinks.map((link) => (
                      <div key={link.href} className="practice-link-card">
                        <p className="practice-link-desc">{link.description}</p>
                        <Link href={link.href} className="btn-primary inline-link">
                          {link.label}
                        </Link>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <SelfCheckList items={topic.selfChecks} invalid={topic.selfChecksInvalid} />
            </div>
          )}
          {tab === "checklist" && (
          <section className="practice-card" aria-labelledby="outcomes-heading">
            <h2 id="outcomes-heading">Saya mampu</h2>
            <p className="muted text-sm">
              Checklist mandiri; mencentang butir tidak menaikkan status belajar secara otomatis.
            </p>

            {topic.outcomes.length === 0 ? (
              <p className="muted text-sm">Belum ada butir kompetensi.</p>
            ) : (
              <div className="compact-list">
                {topic.outcomes.map((outcome) => (
                  <div key={outcome.id} className="row-between" style={{ alignItems: "flex-start" }}>
                    <label className="check-row" style={{ flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={outcome.checked}
                        disabled={topic.effectivelyArchived || busy === outcome.id}
                        onChange={() => void handleToggleOutcome(outcome)}
                      />
                      <span>{outcome.text}</span>
                    </label>
                    {!topic.effectivelyArchived && (
                      <button
                        type="button"
                        className="chip-btn"
                        aria-label={`Hapus butir ${outcome.text}`}
                        onClick={() => requestDeleteOutcome(outcome)}
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!topic.effectivelyArchived && (
              <form onSubmit={handleAddOutcome} className="practice-section">
                <label className="field">
                  <span className="sr-only">Tambah butir saya mampu</span>
                  <input
                    type="text"
                    value={newOutcomeText}
                    onChange={(e) => setNewOutcomeText(e.target.value)}
                    placeholder="Tambah target kemampuan…"
                    maxLength={1000}
                  />
                </label>
                <button type="submit" className="btn-secondary" disabled={busy === "add-outcome"}>
                  + Tambah Butir
                </button>
              </form>
            )}
          </section>

          )}
            </div>
          </div>
        )}
      </dialog>

      {tab === "materi" && confirmation}
    </div>
  );
}
