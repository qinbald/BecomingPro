"use client";

import { useMemo, useState } from "react";
import {
  buildPacketJourneyNoteDraft,
  findPhysicalPath,
  stepJourneyIndex,
} from "../../lib/practice/helpers";
import { createPacketJourney, type JourneyMode, type JourneyNode } from "../../lib/practice/netpath-practice-logic";
import { SavePracticeNote } from "./save-practice-note";

type TopicOption = { id: string; title: string };

function edgeKey(a: string, b: string) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function getNodeX(index: number, count: number, width: number) {
  const pad = 82;
  if (count <= 1) return width / 2;
  return pad + ((width - pad * 2) * index) / (count - 1);
}

function roleBadge(role: JourneyNode["role"]) {
  if (role === "ROUTER") return "L3 Router";
  if (role === "SWITCH") return "L2 Switch";
  return "End Host";
}

export function PacketJourneyLab({
  epoch,
  topics,
  defaultTopicId,
  initialMode = "CROSS_SUBNET",
  onModeChange,
}: {
  epoch: string;
  topics: readonly TopicOption[];
  defaultTopicId: string | null;
  initialMode?: JourneyMode;
  onModeChange?: (mode: JourneyMode) => void;
}) {
  const [mode, setMode] = useState<JourneyMode>(initialMode);
  const [stepIndex, setStepIndex] = useState(0);

  const journey = useMemo(() => createPacketJourney(mode), [mode]);
  const step = journey.steps[stepIndex] ?? journey.steps[0];
  const physicalPath = useMemo(
    () => findPhysicalPath(journey.edges, step.from, step.to),
    [journey.edges, step.from, step.to],
  );

  const activeEdgeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (let i = 0; i < physicalPath.length - 1; i++) {
      keys.add(edgeKey(physicalPath[i], physicalPath[i + 1]));
    }
    return keys;
  }, [physicalPath]);

  const activeNodeIds = useMemo(() => new Set(physicalPath), [physicalPath]);

  function selectMode(nextMode: JourneyMode) {
    setMode(nextMode);
    setStepIndex(0);
    onModeChange?.(nextMode);
  }

  function handleStep(action: "prev" | "next" | "reset") {
    setStepIndex((curr) => stepJourneyIndex(curr, journey.steps.length, action));
  }

  const svgWidth = mode === "CROSS_SUBNET" ? 760 : 540;
  const svgHeight = 165;
  const nodeY = 76;
  const nodePositions = new Map(
    journey.nodes.map((node, idx) => [node.id, { x: getNodeX(idx, journey.nodes.length, svgWidth), y: nodeY }]),
  );

  const isArpStep = step.arp !== null;
  const isInternalStep = step.from === step.to;
  const pathText = isInternalStep
    ? `Pemrosesan internal pada ${journey.nodes.find((n) => n.id === step.from)?.label ?? step.from}`
    : physicalPath.map((id) => journey.nodes.find((n) => n.id === id)?.label ?? id).join(" → ");

  return (
    <section aria-labelledby="packet-journey-heading" className="practice-card">
      <div className="practice-card-header">
        <div>
          <h2 id="packet-journey-heading">Packet Journey</h2>
          <p className="muted">
            Model pembelajaran langkah demi langkah untuk membedakan ARP, frame Ethernet (Layer 2), dan paket IPv4 (Layer 3).
          </p>
        </div>
        <div className="segmented" role="tablist" aria-label="Skenario Packet Journey">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "SAME_SUBNET"}
            className={mode === "SAME_SUBNET" ? "seg-btn active" : "seg-btn"}
            onClick={() => selectMode("SAME_SUBNET")}
          >
            Satu Subnet
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "CROSS_SUBNET"}
            className={mode === "CROSS_SUBNET" ? "seg-btn active" : "seg-btn"}
            onClick={() => selectMode("CROSS_SUBNET")}
          >
            Antar-Subnet (Router)
          </button>
        </div>
      </div>

      <div className="diagram-shell">
        <div className="diagram-scroll">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            width={svgWidth}
            height={svgHeight}
            role="img"
            aria-label={`Topologi ${mode === "CROSS_SUBNET" ? "antar-subnet melalui router" : "satu subnet lokal"}. Langkah ${stepIndex + 1} dari ${journey.steps.length}: ${step.title}. Jalur fisik aktif: ${pathText}.`}
            className="journey-svg"
          >
            {/* Physical edges ONLY from journey.edges — never invent logical ARP links */}
            {journey.edges.map((edge) => {
              const p1 = nodePositions.get(edge.from);
              const p2 = nodePositions.get(edge.to);
              if (!p1 || !p2) return null;
              const isActive = activeEdgeKeys.has(edgeKey(edge.from, edge.to));
              return (
                <line
                  key={`${edge.from}-${edge.to}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  className={
                    isActive
                      ? isArpStep
                        ? "edge-line edge-arp"
                        : "edge-line edge-active"
                      : "edge-line"
                  }
                />
              );
            })}

            {journey.nodes.map((node) => {
              const pos = nodePositions.get(node.id)!;
              const isEndpoint = node.id === step.from || node.id === step.to;
              const isOnPath = activeNodeIds.has(node.id);
              return (
                <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`}>
                  <rect
                    x={-54}
                    y={-28}
                    width={108}
                    height={56}
                    rx={10}
                    className={
                      isEndpoint
                        ? "node-box node-endpoint"
                        : isOnPath
                          ? "node-box node-path"
                          : "node-box"
                    }
                  />
                  <text y={-7} textAnchor="middle" className="node-title">
                    {node.label}
                  </text>
                  <text y={10} textAnchor="middle" className="node-role">
                    {roleBadge(node.role)}
                  </text>
                  {node.ip && (
                    <text y={44} textAnchor="middle" className="node-meta mono">
                      {node.ip}
                    </text>
                  )}
                  {node.mac && (
                    <text y={58} textAnchor="middle" className="node-meta mono">
                      {node.mac}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="diagram-caption">
          <span className={isArpStep ? "badge-amber" : "badge-info"}>
            {isArpStep
              ? "Pesan ARP (Layer 2 — bukan paket IPv4)"
              : step.frame && step.packet
                ? "Frame Ethernet + Paket IPv4"
                : "Keputusan Internal Perangkat"}
          </span>
          <p className="muted text-sm">
            Jalur fisik aktif: <strong>{pathText}</strong>
            {isArpStep && " (komunikasi logis ARP ditelusuri lewat tautan switch fisik yang ada)"}
          </p>
        </div>
      </div>

      <div className="step-controls" role="region" aria-label="Navigasi langkah simulasi">
        <div className="step-buttons">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleStep("prev")}
            disabled={stepIndex === 0}
          >
            Sebelumnya
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => handleStep("next")}
            disabled={stepIndex === journey.steps.length - 1}
          >
            Berikutnya
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => handleStep("reset")}
            disabled={stepIndex === 0}
          >
            Reset
          </button>
        </div>
        <p className="step-counter" aria-live="polite">
          Langkah {stepIndex + 1} dari {journey.steps.length}
        </p>
      </div>

      <article className="step-detail" aria-live="polite">
        <h3>{stepIndex + 1}. {step.title}</h3>
        <p>{step.explanation}</p>

        <div className="metadata-grid">
          <div className="meta-box">
            <h4>Frame Ethernet (Layer 2)</h4>
            {step.frame ? (
              <dl className="kv-list">
                <div><dt>MAC sumber</dt><dd className="mono">{step.frame.sourceMac}</dd></div>
                <div><dt>MAC tujuan</dt><dd className="mono">{step.frame.destinationMac}</dd></div>
              </dl>
            ) : (
              <p className="muted text-sm">Tidak ada frame dikirim keluar pada langkah internal ini.</p>
            )}
          </div>

          <div className="meta-box">
            <h4>Paket IPv4 (Layer 3)</h4>
            {step.packet ? (
              <dl className="kv-list">
                <div><dt>IP sumber</dt><dd className="mono">{step.packet.sourceIp}</dd></div>
                <div><dt>IP tujuan</dt><dd className="mono">{step.packet.destinationIp}</dd></div>
                <div><dt>TTL</dt><dd className="mono">{step.packet.ttl}</dd></div>
              </dl>
            ) : (
              <p className="muted text-sm">
                {isArpStep
                  ? "Tidak ada paket IPv4. ARP berjalan sebagai frame Layer 2 tersendiri."
                  : "Tidak ada paket IPv4 aktif pada langkah ini."}
              </p>
            )}
          </div>

          <div className="meta-box">
            <h4>Pesan ARP</h4>
            {step.arp ? (
              <dl className="kv-list">
                <div><dt>Operasi</dt><dd className="mono">{step.arp.operation}</dd></div>
                <div><dt>Sender IP / MAC</dt><dd className="mono">{step.arp.senderIp} ({step.arp.senderMac})</dd></div>
                <div>
                  <dt>Target IP / MAC</dt>
                  <dd className="mono">{step.arp.targetIp} ({step.arp.targetMac ?? "belum diketahui"})</dd>
                </div>
              </dl>
            ) : (
              <p className="muted text-sm">Tidak ada pesan ARP pada langkah ini.</p>
            )}
          </div>
        </div>
      </article>

      <div className="step-timeline" aria-label="Daftar seluruh langkah">
        <h3>Urutan langkah skenario</h3>
        <ol className="timeline-list">
          {journey.steps.map((item, idx) => (
            <li key={item.id}>
              <button
                type="button"
                className={idx === stepIndex ? "timeline-btn active" : "timeline-btn"}
                aria-current={idx === stepIndex ? "step" : undefined}
                onClick={() => setStepIndex(idx)}
              >
                <span className="mono">{idx + 1}.</span> {item.title}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="assumptions-box">
        <h3>Asumsi & batasan model pembelajaran</h3>
        <p className="muted text-sm">
          Simulasi ini adalah model pembelajaran konseptual tanpa lalu lintas jaringan nyata, bukan emulator perangkat penuh.
        </p>
        <ul>
          {journey.assumptions.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <SavePracticeNote
        epoch={epoch}
        topics={topics}
        defaultTopicId={defaultTopicId}
        createDraft={() => buildPacketJourneyNoteDraft(journey, stepIndex)}
      />
    </section>
  );
}
