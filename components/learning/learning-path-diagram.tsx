"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { STATUS_LABELS, statusBadgeClass } from "../../lib/learning/labels";
import type { FoundationStepNode, LearningPathData, ModulePathNode } from "../../lib/learning/path-map";
import type { LearningStatus } from "../../lib/learning/progress";

type ViewMode = "foundation" | "modules";
type StatusFilter = "ALL" | LearningStatus;

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "IN_PROGRESS", label: "Sedang dipelajari" },
  { value: "REVIEW", label: "Perlu diulang" },
  { value: "UNDERSTOOD", label: "Dikuasai" },
  { value: "NOT_STARTED", label: "Belum mulai" },
];

function shortLabel(text: string, maxLen = 20): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + "…";
}

function statusSymbol(status: LearningStatus): string {
  if (status === "UNDERSTOOD") return "✓";
  if (status === "IN_PROGRESS") return "●";
  if (status === "REVIEW") return "!";
  return "○";
}

function nodeStatusClass(status: LearningStatus): string {
  if (status === "UNDERSTOOD") return "lmap-node-ok";
  if (status === "IN_PROGRESS") return "lmap-node-progress";
  if (status === "REVIEW") return "lmap-node-review";
  return "lmap-node-idle";
}

function getSerpentineCoords(index: number, perRow: number, cellW: number, cellH: number, padX: number, padY: number) {
  const row = Math.floor(index / perRow);
  const colInRow = index % perRow;
  const col = row % 2 === 0 ? colInRow : perRow - 1 - colInRow;
  return {
    x: padX + col * cellW,
    y: padY + row * cellH,
    row,
    col,
  };
}

export function LearningPathDiagram({
  data,
  defaultView = "foundation",
  onFocusModule,
}: {
  data: LearningPathData;
  defaultView?: ViewMode;
  onFocusModule?: (moduleId: string) => void;
}) {
  const hasFoundation = data.foundationSteps.length > 0;
  const [view, setView] = useState<ViewMode>(hasFoundation ? defaultView : "modules");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const defaultFoundationId = useMemo(
    () => data.foundationSteps.find((s) => s.isCurrent)?.id ?? data.foundationSteps[0]?.id ?? null,
    [data.foundationSteps],
  );
  const defaultModuleId = useMemo(
    () => data.moduleNodes.find((m) => m.isCurrent)?.id ?? data.moduleNodes[0]?.id ?? null,
    [data.moduleNodes],
  );

  const [selectedFoundationId, setSelectedFoundationId] = useState<string | null>(defaultFoundationId);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(defaultModuleId);

  const selectedFoundation: FoundationStepNode | null =
    data.foundationSteps.find((s) => s.id === selectedFoundationId) ?? data.foundationSteps[0] ?? null;
  const selectedModule: ModulePathNode | null =
    data.moduleNodes.find((m) => m.id === selectedModuleId) ?? data.moduleNodes[0] ?? null;

  const foundationMastered = data.foundationSteps.filter((s) => s.status === "UNDERSTOOD").length;
  const activeModuleCount = data.moduleNodes.length;
  const completedModuleCount = data.moduleNodes.filter((m) => m.state === "UNDERSTOOD").length;

  if (data.moduleNodes.length === 0) {
    return null;
  }

  function handleFoundationKey(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = data.foundationSteps[(idx + 1) % data.foundationSteps.length];
      if (next) setSelectedFoundationId(next.id);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = data.foundationSteps[(idx - 1 + data.foundationSteps.length) % data.foundationSteps.length];
      if (prev) setSelectedFoundationId(prev.id);
    } else if (e.key === "Home") {
      e.preventDefault();
      if (data.foundationSteps[0]) setSelectedFoundationId(data.foundationSteps[0].id);
    } else if (e.key === "End") {
      e.preventDefault();
      const last = data.foundationSteps[data.foundationSteps.length - 1];
      if (last) setSelectedFoundationId(last.id);
    }
  }

  function handleModuleKey(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = data.moduleNodes[(idx + 1) % data.moduleNodes.length];
      if (next) setSelectedModuleId(next.id);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = data.moduleNodes[(idx - 1 + data.moduleNodes.length) % data.moduleNodes.length];
      if (prev) setSelectedModuleId(prev.id);
    }
  }

  // Layout parameters for Foundation serpentine SVG (5 columns × 2 rows)
  const fPerRow = 5;
  const fCellW = 176;
  const fCellH = 122;
  const fPadX = 98;
  const fPadY = 66;
  const fRows = Math.max(1, Math.ceil(data.foundationSteps.length / fPerRow));
  const fSvgW = fPadX * 2 + (Math.min(data.foundationSteps.length, fPerRow) - 1) * fCellW;
  const fSvgH = fPadY * 2 + (fRows - 1) * fCellH + 14;
  const fCoords = data.foundationSteps.map((_, idx) =>
    getSerpentineCoords(idx, fPerRow, fCellW, fCellH, fPadX, fPadY),
  );

  // Layout parameters for 14-Module serpentine SVG (5 columns × 3 rows)
  const mPerRow = 5;
  const mCellW = 176;
  const mCellH = 118;
  const mPadX = 98;
  const mPadY = 62;
  const mRows = Math.max(1, Math.ceil(data.moduleNodes.length / mPerRow));
  const mSvgW = mPadX * 2 + (Math.min(data.moduleNodes.length, mPerRow) - 1) * mCellW;
  const mSvgH = mPadY * 2 + (mRows - 1) * mCellH + 14;
  const mCoords = data.moduleNodes.map((_, idx) =>
    getSerpentineCoords(idx, mPerRow, mCellW, mCellH, mPadX, mPadY),
  );

  const selectedFIdx = selectedFoundation ? data.foundationSteps.findIndex((s) => s.id === selectedFoundation.id) : -1;

  return (
    <section className="practice-card lmap-section" aria-labelledby="learning-map-heading">
      <div className="practice-card-header">
        <div>
          <div className="row-inline">
            <h2 id="learning-map-heading">Peta Alur Belajar Interaktif</h2>
            <span className="badge-info">Interaktif</span>
          </div>
          <p className="muted text-sm">
            Klik simpul untuk menelusuri urutan mulai, posisi belajar saat ini, prasyarat, dan langkah berikutnya.
          </p>
        </div>

        <div className="segmented" role="tablist" aria-label="Mode peta belajar">
          {hasFoundation && (
            <button
              type="button"
              role="tab"
              aria-selected={view === "foundation"}
              className={view === "foundation" ? "seg-btn active" : "seg-btn"}
              onClick={() => setView("foundation")}
            >
              Jalur Fondasi ({foundationMastered}/{data.foundationSteps.length})
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={view === "modules"}
            className={view === "modules" ? "seg-btn active" : "seg-btn"}
            onClick={() => setView("modules")}
          >
            Peta Modul ({completedModuleCount}/{activeModuleCount})
          </button>
        </div>
      </div>

      {/* Journey Orientation Strip: Start -> Current -> Next */}
      <div className="lmap-orientation" aria-label="Orientasi posisi belajar">
        <div className="lmap-orient-card">
          <span className="lmap-orient-tag lmap-tag-start">Mulai dari</span>
          {data.startTopic ? (
            <>
              <Link href={`/learn/${data.startTopic.id}`} className="lmap-orient-title">
                {data.startTopic.title}
              </Link>
              <span className="muted text-sm">{data.startTopic.moduleTitle}</span>
            </>
          ) : (
            <span className="muted text-sm">Belum ada topik aktif</span>
          )}
        </div>

        <div className="lmap-orient-card lmap-orient-current">
          <span className="lmap-orient-tag lmap-tag-current">Sedang di sini</span>
          {data.currentTopicId && data.currentTopicTitle ? (
            <>
              <Link href={`/learn/${data.currentTopicId}`} className="lmap-orient-title">
                {data.currentTopicTitle}
              </Link>
              <span className="muted text-sm">
                {data.currentModuleTitle}
                {data.currentStatus ? ` · ${STATUS_LABELS[data.currentStatus]}` : ""}
              </span>
            </>
          ) : (
            <span className="muted text-sm">Pilih topik untuk memulai</span>
          )}
        </div>

        <div className="lmap-orient-card">
          <span className="lmap-orient-tag lmap-tag-next">Target berikutnya</span>
          {data.nextTopic ? (
            <>
              <Link href={`/learn/${data.nextTopic.id}`} className="lmap-orient-title">
                {data.nextTopic.title}
              </Link>
              <span className="muted text-sm">{data.nextTopic.moduleTitle}</span>
            </>
          ) : (
            <span className="muted text-sm">Semua materi pada jalur sudah dituntaskan</span>
          )}
        </div>
      </div>

      {/* Status highlight filter */}
      <div className="lmap-toolbar">
        <div className="preset-row" role="group" aria-label="Sorot status belajar pada peta">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={statusFilter === opt.value}
              className={statusFilter === opt.value ? "chip-btn chip-btn-active" : "chip-btn"}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="lmap-legend text-sm muted" aria-hidden="true">
          <span><i className="lmap-dot lmap-dot-ok" /> Dikuasai</span>
          <span><i className="lmap-dot lmap-dot-progress" /> Sedang dipelajari</span>
          <span><i className="lmap-dot lmap-dot-review" /> Perlu Review</span>
          <span><i className="lmap-dot lmap-dot-idle" /> Belum mulai</span>
        </div>
      </div>

      {/* Interactive SVG Flow Diagram */}
      <div className="diagram-shell">
        <div className="diagram-scroll">
          {view === "foundation" && hasFoundation ? (
            <svg
              viewBox={`0 0 ${fSvgW} ${fSvgH}`}
              width={fSvgW}
              height={fSvgH}
              role="group"
              aria-label="Diagram alur 10 materi fondasi jaringan dari langkah 1 hingga 10"
              className="diagram-svg learning-map-svg"
            >
              {/* Connecting paths between consecutive steps */}
              {data.foundationSteps.map((step, idx) => {
                if (idx >= data.foundationSteps.length - 1) return null;
                const a = fCoords[idx];
                const b = fCoords[idx + 1];
                const masteredEdge = step.status === "UNDERSTOOD";
                const activeEdge = step.isCurrent || data.foundationSteps[idx + 1]?.isCurrent;
                const sameRow = a.row === b.row;

                const d = sameRow
                  ? `M ${a.x} ${a.y} L ${b.x} ${b.y}`
                  : `M ${a.x} ${a.y} L ${a.x} ${b.y}`;

                return (
                  <path
                    key={`f-edge-${step.id}`}
                    d={d}
                    className={
                      masteredEdge
                        ? "lmap-edge lmap-edge-ok"
                        : activeEdge
                          ? "lmap-edge lmap-edge-active"
                          : "lmap-edge"
                    }
                  />
                );
              })}

              {/* Step nodes */}
              {data.foundationSteps.map((step, idx) => {
                const { x, y } = fCoords[idx];
                const isSelected = selectedFoundation?.id === step.id;
                const dimmed = statusFilter !== "ALL" && step.status !== statusFilter;
                const pillText = step.isCurrent
                  ? "SEDANG DI SINI"
                  : step.isStart
                    ? "MULAI"
                    : step.isNext
                      ? "BERIKUTNYA"
                      : null;

                return (
                  <g
                    key={step.id}
                    transform={`translate(${x}, ${y})`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`Langkah ${step.stepNumber}: ${step.title}. Status: ${STATUS_LABELS[step.status]}${step.isCurrent ? ". Posisi saat ini" : ""}`}
                    className={`lmap-node-group ${dimmed ? "lmap-dimmed" : ""}`}
                    onClick={() => setSelectedFoundationId(step.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedFoundationId(step.id);
                      } else {
                        handleFoundationKey(e, idx);
                      }
                    }}
                  >
                    {pillText && (
                      <g transform="translate(0, -40)">
                        <rect
                          x={-48}
                          y={-11}
                          width={96}
                          height={20}
                          rx={10}
                          className={
                            step.isCurrent
                              ? "lmap-pill-current"
                              : step.isStart
                                ? "lmap-pill-start"
                                : "lmap-pill-next"
                          }
                        />
                        <text y={3} textAnchor="middle" className="lmap-pill-text">
                          {pillText}
                        </text>
                      </g>
                    )}

                    <rect
                      x={-72}
                      y={-26}
                      width={144}
                      height={56}
                      rx={10}
                      className={`lmap-node-box ${nodeStatusClass(step.status)} ${step.isCurrent ? "lmap-node-current" : ""} ${isSelected ? "lmap-node-selected" : ""}`}
                    />
                    <text x={-58} y={-8} className="lmap-step-num mono">
                      #{step.stepNumber}
                    </text>
                    <text x={58} y={-7} textAnchor="end" className={`lmap-step-icon ${nodeStatusClass(step.status)}`}>
                      {statusSymbol(step.status)}
                    </text>
                    <text x={0} y={10} textAnchor="middle" className="lmap-node-title">
                      {shortLabel(step.title, 19)}
                    </text>
                    <text x={0} y={24} textAnchor="middle" className="lmap-node-sub">
                      {shortLabel(step.moduleTitle, 21)}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <svg
              viewBox={`0 0 ${mSvgW} ${mSvgH}`}
              width={mSvgW}
              height={mSvgH}
              role="group"
              aria-label={`Diagram peta ${data.moduleNodes.length} modul kurikulum jaringan`}
              className="diagram-svg learning-map-svg"
            >
              {/* Connecting paths between modules */}
              {data.moduleNodes.map((mod, idx) => {
                if (idx >= data.moduleNodes.length - 1) return null;
                const a = mCoords[idx];
                const b = mCoords[idx + 1];
                const masteredEdge = mod.state === "UNDERSTOOD";
                const activeEdge = mod.isCurrent || data.moduleNodes[idx + 1]?.isCurrent;
                const d = a.row === b.row ? `M ${a.x} ${a.y} L ${b.x} ${b.y}` : `M ${a.x} ${a.y} L ${a.x} ${b.y}`;
                return (
                  <path
                    key={`m-edge-${mod.id}`}
                    d={d}
                    className={
                      masteredEdge
                        ? "lmap-edge lmap-edge-ok"
                        : activeEdge
                          ? "lmap-edge lmap-edge-active"
                          : "lmap-edge"
                    }
                  />
                );
              })}

              {data.moduleNodes.map((mod, idx) => {
                const { x, y } = mCoords[idx];
                const isSelected = selectedModule?.id === mod.id;
                const dimmed = statusFilter !== "ALL" && mod.state !== statusFilter;
                const pillText = mod.isCurrent
                  ? "MODUL AKTIF"
                  : mod.isStart
                    ? "MULAI"
                    : mod.isNext
                      ? "LANJUTAN"
                      : null;

                return (
                  <g
                    key={mod.id}
                    transform={`translate(${x}, ${y})`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`Modul ${mod.stepNumber}: ${mod.title}. ${mod.understoodTopics} dari ${mod.totalTopics} topik dikuasai.${mod.isCurrent ? " Modul aktif saat ini." : ""}`}
                    className={`lmap-node-group ${dimmed ? "lmap-dimmed" : ""}`}
                    onClick={() => setSelectedModuleId(mod.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedModuleId(mod.id);
                      } else {
                        handleModuleKey(e, idx);
                      }
                    }}
                  >
                    {pillText && (
                      <g transform="translate(0, -39)">
                        <rect
                          x={-44}
                          y={-10}
                          width={88}
                          height={19}
                          rx={9.5}
                          className={
                            mod.isCurrent
                              ? "lmap-pill-current"
                              : mod.isStart
                                ? "lmap-pill-start"
                                : "lmap-pill-next"
                          }
                        />
                        <text y={3} textAnchor="middle" className="lmap-pill-text">
                          {pillText}
                        </text>
                      </g>
                    )}

                    <rect
                      x={-72}
                      y={-26}
                      width={144}
                      height={56}
                      rx={10}
                      className={`lmap-node-box ${nodeStatusClass(mod.state)} ${mod.isCurrent ? "lmap-node-current" : ""} ${isSelected ? "lmap-node-selected" : ""}`}
                    />
                    <text x={-58} y={-8} className="lmap-step-num mono">
                      M{mod.stepNumber}
                    </text>
                    <text x={58} y={-8} textAnchor="end" className="lmap-step-num mono">
                      {mod.understoodTopics}/{mod.totalTopics}
                    </text>
                    <text x={0} y={10} textAnchor="middle" className="lmap-node-title">
                      {shortLabel(mod.title, 19)}
                    </text>
                    <text x={0} y={24} textAnchor="middle" className="lmap-node-sub">
                      {mod.readyTopics > 0 ? `${mod.readyTopics} siap baca` : "Outline"}
                      {mod.reviewTopics > 0 ? ` · ${mod.reviewTopics} review` : ""}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Selected Node Inspector Panel */}
      {view === "foundation" && selectedFoundation && (
        <div className="lmap-inspector" aria-live="polite">
          <div className="row-between">
            <div className="row-inline">
              <span className="badge-info mono">Langkah {selectedFoundation.stepNumber}/{data.foundationSteps.length}</span>
              <h3>{selectedFoundation.title}</h3>
              <span className={statusBadgeClass(selectedFoundation.status)}>
                {STATUS_LABELS[selectedFoundation.status]}
              </span>
              {selectedFoundation.isCurrent && <span className="badge-info">Posisi saat ini</span>}
            </div>
            <div className="row-inline">
              <button
                type="button"
                className="btn-ghost"
                disabled={selectedFIdx <= 0}
                onClick={() => {
                  if (selectedFIdx > 0) setSelectedFoundationId(data.foundationSteps[selectedFIdx - 1].id);
                }}
              >
                ← Sebelumnya
              </button>
              <button
                type="button"
                className="btn-ghost"
                disabled={selectedFIdx < 0 || selectedFIdx >= data.foundationSteps.length - 1}
                onClick={() => {
                  if (selectedFIdx >= 0 && selectedFIdx < data.foundationSteps.length - 1) {
                    setSelectedFoundationId(data.foundationSteps[selectedFIdx + 1].id);
                  }
                }}
              >
                Berikutnya →
              </button>
              <Link href={`/learn/${selectedFoundation.id}`} className="btn-primary inline-link">
                Buka Materi
              </Link>
            </div>
          </div>

          <p className="muted text-sm">
            Modul: <strong>{selectedFoundation.moduleTitle}</strong>
            {selectedFoundation.outcomesTotal > 0
              ? ` · Checklist kompetensi: ${selectedFoundation.outcomesDone}/${selectedFoundation.outcomesTotal}`
              : ""}
          </p>
          {selectedFoundation.summary && <p className="text-sm">{selectedFoundation.summary}</p>}
          {selectedFoundation.prerequisiteText && (
            <p className="muted text-sm">
              <strong>Prasyarat:</strong> {selectedFoundation.prerequisiteText}
            </p>
          )}

          {selectedFoundation.priorUnmastered.length > 0 && (
            <div className="lmap-prereq-hint text-sm">
              <strong>Urutan disarankan:</strong> Ada {selectedFoundation.priorUnmastered.length} topik fondasi sebelumnya yang belum ditandai Dikuasai (mulai dari{" "}
              <button
                type="button"
                className="lmap-inline-btn"
                onClick={() => setSelectedFoundationId(selectedFoundation.priorUnmastered[0].id)}
              >
                {selectedFoundation.priorUnmastered[0].title}
              </button>
              ). Anda tetap bebas membuka materi ini kapan saja.
            </div>
          )}
        </div>
      )}

      {view === "modules" && selectedModule && (
        <div className="lmap-inspector" aria-live="polite">
          <div className="row-between">
            <div className="row-inline">
              <span className="badge-info mono">Modul {selectedModule.stepNumber}/{data.moduleNodes.length}</span>
              <h3>{selectedModule.title}</h3>
              <span className={statusBadgeClass(selectedModule.state)}>
                {selectedModule.understoodTopics}/{selectedModule.totalTopics} dikuasai ({selectedModule.progressPercent === null ? "—" : `${selectedModule.progressPercent}%`})
              </span>
            </div>
            <div className="row-inline">
              {onFocusModule ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onFocusModule(selectedModule.id)}
                >
                  Fokus Modul di Daftar
                </button>
              ) : (
                <Link href={`/roadmap?moduleId=${selectedModule.id}`} className="btn-secondary inline-link">
                  Buka di Roadmap
                </Link>
              )}
              {selectedModule.topics[0] && (
                <Link
                  href={`/learn/${(selectedModule.topics.find((t) => t.status !== "UNDERSTOOD") ?? selectedModule.topics[0]).id}`}
                  className="btn-primary inline-link"
                >
                  Mulai / Lanjut Topik
                </Link>
              )}
            </div>
          </div>

          {selectedModule.summary && <p className="muted text-sm">{selectedModule.summary}</p>}

          <div className="lmap-topic-chips" aria-label={`Daftar topik pada ${selectedModule.title}`}>
            {selectedModule.topics.map((topic) => (
              <Link
                key={topic.id}
                href={`/learn/${topic.id}`}
                className={`lmap-topic-chip ${nodeStatusClass(topic.status)}`}
              >
                <span className="lmap-chip-icon" aria-hidden="true">{statusSymbol(topic.status)}</span>
                <span>{topic.title}</span>
                <span className={topic.contentState === "READY" ? "badge-info" : "badge-muted"}>
                  {topic.contentState === "READY" ? "Siap" : "Outline"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
