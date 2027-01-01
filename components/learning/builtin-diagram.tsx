"use client";

import { useState } from "react";
import type { BuiltinDiagramKey } from "../../lib/schemas/capture";

type Props = {
  diagramKey: BuiltinDiagramKey;
  topicSlug?: string;
  title: string;
  alt: string;
  caption?: string | null;
  source?: string | null;
  compact?: boolean;
  onOpenVisualTab?: () => void;
};

/* ---------- 1. Topology Interactive Diagram ---------- */
type TopologyScenario = "lan" | "wifi" | "wan";
type TopologyNodeKey = "pca" | "pcb" | "switch" | "ap" | "router" | "wan";

const TOPOLOGY_SCENARIOS: Record<
  TopologyScenario,
  { label: string; activeNodes: TopologyNodeKey[]; activeEdges: string[]; summary: string }
> = {
  lan: {
    label: "Satu LAN (PC A → PC B)",
    activeNodes: ["pca", "switch", "pcb"],
    activeEdges: ["pca-sw", "pcb-sw"],
    summary:
      "PC A dan PC B berada di satu subnet/VLAN. Switch meneruskan frame berdasarkan tabel MAC secara lokal; Router tidak perlu dilalui.",
  },
  wifi: {
    label: "Wi-Fi (Klien → AP → LAN)",
    activeNodes: ["ap", "switch", "pca"],
    activeEdges: ["ap-sw", "pca-sw"],
    summary:
      "Access Point menjembatani klien nirkabel (802.11) ke jaringan Ethernet berkabel melalui Switch dalam segmen LAN yang sama.",
  },
  wan: {
    label: "Lintas Subnet (PC A → Router → WAN)",
    activeNodes: ["pca", "switch", "router", "wan"],
    activeEdges: ["pca-sw", "sw-r", "r-wan"],
    summary:
      "Tujuan berada di subnet berbeda. PC A mengirim frame ke MAC default gateway (Router), lalu Router meneruskan paket IP ke jaringan tujuan/ISP.",
  },
};

const TOPOLOGY_NODE_INFO: Record<TopologyNodeKey, { name: string; layer: string; role: string }> = {
  pca: {
    name: "PC A (End Host)",
    layer: "L1–L7 (Endpoint)",
    role: "Membuat data aplikasi, paket IP, dan frame Ethernet; memilih MAC tujuan lokal (PC B) atau MAC gateway (Router).",
  },
  pcb: {
    name: "PC B (End Host)",
    layer: "L1–L7 (Endpoint)",
    role: "Host tujuan pada LAN yang sama. Menerima frame langsung dari Switch tanpa memerlukan routing Layer 3.",
  },
  switch: {
    name: "Switch LAN",
    layer: "Layer 2 (Data Link)",
    role: "Mempelajari MAC sumber tiap port dan meneruskan frame Ethernet ke port tujuan dalam satu broadcast domain/VLAN.",
  },
  ap: {
    name: "Access Point (Wi-Fi)",
    layer: "Layer 2 (Akses Nirkabel)",
    role: "Menghubungkan perangkat Wi-Fi ke LAN berkabel. AP bukan otomatis router atau firewall.",
  },
  router: {
    name: "Router (Default Gateway)",
    layer: "Layer 3 (Network)",
    role: "Menghubungkan subnet berbeda, memeriksa tabel routing, mengurangi TTL IPv4, dan membentuk frame baru di link keluar.",
  },
  wan: {
    name: "Subnet Lain / ISP",
    layer: "Layer 3 (Antarjaringan)",
    role: "Jaringan di luar LAN lokal yang hanya dapat dijangkau melalui keputusan routing Layer 3.",
  },
};

function TopologyInteractive({ title, alt }: { title: string; alt: string }) {
  const [scenario, setScenario] = useState<TopologyScenario>("lan");
  const [selectedNode, setSelectedNode] = useState<TopologyNodeKey | null>(null);

  const active = TOPOLOGY_SCENARIOS[scenario];
  const isNodeOn = (id: TopologyNodeKey) => active.activeNodes.includes(id);
  const isEdgeOn = (id: string) => active.activeEdges.includes(id);

  function pickNode(id: TopologyNodeKey) {
    setSelectedNode((curr) => (curr === id ? null : id));
  }

  return (
    <div className="diag-interactive">
      <div className="diag-controls" role="group" aria-label="Pilih skenario aliran topologi">
        {(Object.keys(TOPOLOGY_SCENARIOS) as TopologyScenario[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={scenario === key}
            className={scenario === key ? "chip-btn chip-btn-active" : "chip-btn"}
            onClick={() => {
              setScenario(key);
              setSelectedNode(null);
            }}
          >
            {TOPOLOGY_SCENARIOS[key].label}
          </button>
        ))}
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 720 218" width={720} height={218} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="16" y="14" width="445" height="190" rx="10" className="diag-zone" />
          <text x="30" y="34" className="diag-zone-label">LAN Kantor Kecil (Layer 2 · Broadcast Domain)</text>
          <rect x="488" y="14" width="216" height="190" rx="10" className="diag-zone-alt" />
          <text x="502" y="34" className="diag-zone-label">Jaringan Lain / WAN (Layer 3)</text>

          <line x1="126" y1="88" x2="225" y2="116" className={isEdgeOn("pca-sw") ? "edge-line edge-active" : "edge-line"} />
          <line x1="126" y1="156" x2="225" y2="128" className={isEdgeOn("pcb-sw") ? "edge-line edge-active" : "edge-line"} />
          <line x1="335" y1="122" x2="395" y2="122" className={isEdgeOn("sw-r") ? "edge-line edge-active" : "edge-line"} />
          <line x1="280" y1="92" x2="280" y2="72" className={isEdgeOn("ap-sw") ? "edge-line edge-active" : "edge-line"} />
          <line x1="450" y1="122" x2="525" y2="122" className={isEdgeOn("r-wan") ? "edge-line edge-active" : "edge-line"} />

          {(
            [
              { id: "pca" as const, x: 76, y: 86, w: 100, h: 44, t: "PC A", sub: "End Host" },
              { id: "pcb" as const, x: 76, y: 156, w: 100, h: 44, t: "PC B", sub: "End Host" },
              { id: "switch" as const, x: 280, y: 122, w: 110, h: 52, t: "Switch", sub: "Forwarding MAC" },
              { id: "ap" as const, x: 280, y: 58, w: 126, h: 28, t: "AP → Klien Wi-Fi", sub: "" },
              { id: "router" as const, x: 425, y: 122, w: 84, h: 52, t: "Router", sub: "Gateway L3" },
              { id: "wan" as const, x: 596, y: 122, w: 144, h: 56, t: "Subnet / ISP", sub: "Routing L3" },
            ]
          ).map((n) => {
            const on = isNodeOn(n.id);
            const picked = selectedNode === n.id;
            return (
              <g
                key={n.id}
                transform={`translate(${n.x}, ${n.y})`}
                role="button"
                tabIndex={0}
                aria-pressed={picked}
                aria-label={`Inspeksi ${TOPOLOGY_NODE_INFO[n.id].name}`}
                className="diag-clickable"
                onClick={() => pickNode(n.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    pickNode(n.id);
                  }
                }}
              >
                <rect
                  x={-n.w / 2}
                  y={-n.h / 2}
                  width={n.w}
                  height={n.h}
                  rx="8"
                  className={
                    picked
                      ? "node-box node-selected"
                      : on
                        ? "node-box node-endpoint"
                        : "node-box"
                  }
                />
                {n.sub ? (
                  <>
                    <text y="-4" textAnchor="middle" className="node-title">{n.t}</text>
                    <text y="13" textAnchor="middle" className="node-role">{n.sub}</text>
                  </>
                ) : (
                  <text y="4" textAnchor="middle" className="node-role">{n.t}</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <p className="text-sm"><strong>Alur aktif ({active.label}):</strong> {active.summary}</p>
        {selectedNode ? (
          <p className="text-sm muted">
            <strong>{TOPOLOGY_NODE_INFO[selectedNode].name}</strong> ({TOPOLOGY_NODE_INFO[selectedNode].layer}):{" "}
            {TOPOLOGY_NODE_INFO[selectedNode].role}
          </p>
        ) : (
          <p className="text-sm muted">Tip: Klik perangkat pada diagram (PC A, Switch, AP, Router, atau ISP) untuk memeriksa perannya.</p>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. OSI & TCP/IP Interactive Diagram ---------- */
const OSI_LAYERS = [
  { num: 7, name: "7. Application", tcpGroup: "app", pdu: "Data", examples: "HTTP/HTTPS, DNS, DHCP, SSH", check: "Cek layanan aplikasi, sertifikat TLS, dan resolusi DNS." },
  { num: 6, name: "6. Presentation", tcpGroup: "app", pdu: "Data", examples: "Encoding UTF-8, kompresi, enkripsi TLS", check: "Cek format payload/encoding atau negosiasi enkripsi." },
  { num: 5, name: "5. Session", tcpGroup: "app", pdu: "Data", examples: "Pengelolaan dialog/sesi aplikasi", check: "Cek timeout sesi, token, atau reset koneksi aplikasi." },
  { num: 4, name: "4. Transport", tcpGroup: "transport", pdu: "Segmen (TCP) / Datagram (UDP)", examples: "TCP (port 80/443/22), UDP (port 53/67)", check: "Cek port terbuka, firewall, atau handshake TCP." },
  { num: 3, name: "3. Network", tcpGroup: "internet", pdu: "Paket (Packet)", examples: "IPv4, IPv6, ICMP, OSPF", check: "Cek alamat IP, subnet mask, default gateway, dan tabel routing." },
  { num: 2, name: "2. Data Link", tcpGroup: "link", pdu: "Frame", examples: "Ethernet, Wi-Fi (802.11), ARP, VLAN 802.1Q", check: "Cek alamat MAC, tabel ARP, VLAN access/trunk." },
  { num: 1, name: "1. Physical", tcpGroup: "link", pdu: "Bit / Sinyal", examples: "Kabel UTP, serat optik, gelombang radio", check: "Cek status link LED, kabel, SFP, dan sinyal Wi-Fi." },
] as const;

function OsiInteractive({ title, alt }: { title: string; alt: string }) {
  const [selectedIdx, setSelectedIdx] = useState(0); // 0 = Layer 7, 6 = Layer 1
  const current = OSI_LAYERS[selectedIdx];

  return (
    <div className="diag-interactive">
      <div className="diag-controls">
        <button
          type="button"
          className="chip-btn"
          disabled={selectedIdx === 0}
          onClick={() => setSelectedIdx((v) => Math.max(0, v - 1))}
        >
          ↑ Naik (Dekapsulasi)
        </button>
        <button
          type="button"
          className="chip-btn"
          disabled={selectedIdx === OSI_LAYERS.length - 1}
          onClick={() => setSelectedIdx((v) => Math.min(OSI_LAYERS.length - 1, v + 1))}
        >
          ↓ Turun (Enkapsulasi)
        </button>
        <span className="muted text-sm">Klik lapisan OSI atau kelompok TCP/IP untuk melihat pemetaan.</span>
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 680 258" width={680} height={258} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <text x="150" y="22" textAnchor="middle" className="node-title">Model OSI (7 Lapisan)</text>
          <text x="510" y="22" textAnchor="middle" className="node-title">Model TCP/IP (4 Kelompok)</text>

          <line x1="260" y1="76" x2="390" y2="76" className={current.tcpGroup === "app" ? "edge-line edge-active" : "edge-line"} />
          <line x1="260" y1="136" x2="390" y2="136" className={current.tcpGroup === "transport" ? "edge-line edge-active" : "edge-line"} />
          <line x1="260" y1="166" x2="390" y2="166" className={current.tcpGroup === "internet" ? "edge-line edge-active" : "edge-line"} />
          <line x1="260" y1="211" x2="390" y2="211" className={current.tcpGroup === "link" ? "edge-line edge-active" : "edge-line"} />

          {OSI_LAYERS.map((layer, idx) => {
            const y = 34 + idx * 30;
            const picked = idx === selectedIdx;
            const sameGroup = layer.tcpGroup === current.tcpGroup;
            return (
              <g
                key={layer.name}
                role="button"
                tabIndex={0}
                aria-pressed={picked}
                aria-label={`Pilih ${layer.name}`}
                className="diag-clickable"
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedIdx(idx);
                  }
                }}
              >
                <rect
                  x="40"
                  y={y}
                  width="220"
                  height="24"
                  rx="5"
                  className={picked ? "node-box node-selected" : sameGroup ? "node-box node-path" : "node-box"}
                />
                <text x="150" y={y + 16} textAnchor="middle" className={picked ? "node-title" : "node-role"}>
                  {layer.name}
                </text>
              </g>
            );
          })}

          {(
            [
              { group: "app", y: 34, h: 84, title: "Application", sub: "HTTP, DNS, DHCP, SSH", targetIdx: 0 },
              { group: "transport", y: 124, h: 24, title: "Transport (TCP / UDP)", sub: "", targetIdx: 3 },
              { group: "internet", y: 154, h: 24, title: "Internet (IPv4 / IPv6 / ICMP)", sub: "", targetIdx: 4 },
              { group: "link", y: 184, h: 54, title: "Network Access", sub: "Ethernet, Wi-Fi, Kabel/Serat", targetIdx: 5 },
            ] as const
          ).map((box) => {
            const active = current.tcpGroup === box.group;
            return (
              <g
                key={box.group}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={`Pilih kelompok TCP/IP ${box.title}`}
                className="diag-clickable"
                onClick={() => setSelectedIdx(box.targetIdx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedIdx(box.targetIdx);
                  }
                }}
              >
                <rect
                  x="390"
                  y={box.y}
                  width="240"
                  height={box.h}
                  rx="6"
                  className={active ? "node-box node-selected" : "node-box"}
                />
                {box.sub ? (
                  <>
                    <text x="510" y={box.y + box.h / 2 - 4} textAnchor="middle" className="node-title">{box.title}</text>
                    <text x="510" y={box.y + box.h / 2 + 14} textAnchor="middle" className="node-role">{box.sub}</text>
                  </>
                ) : (
                  <text x="510" y={box.y + 16} textAnchor="middle" className={active ? "node-title" : "node-role"}>{box.title}</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <div className="row-inline">
          <span className="badge-info">{current.name}</span>
          <span className="badge-muted">PDU: {current.pdu}</span>
        </div>
        <p className="text-sm"><strong>Contoh protokol/media:</strong> {current.examples}</p>
        <p className="text-sm muted"><strong>Fokus diagnosis:</strong> {current.check}</p>
      </div>
    </div>
  );
}

/* ---------- 3. Packet Encapsulation & Hop Interactive Diagram ---------- */
const PACKET_STEPS = [
  {
    label: "1. Enkapsulasi di Host A",
    activeNode: "A",
    activeEdge: "none",
    mac: "MAC A → MAC R-in",
    ip: "192.168.10.10 → 192.168.20.20",
    ttl: 64,
    note: "Host A tahu tujuan (.20.20) beda subnet, jadi MAC tujuan diisi MAC interface gateway (R-in), sedangkan IP tujuan tetap Host B.",
  },
  {
    label: "2. Frame LAN 1 ke Router",
    activeNode: "A-R",
    activeEdge: "left",
    mac: "MAC A → MAC R-in",
    ip: "192.168.10.10 → 192.168.20.20",
    ttl: 64,
    note: "Frame melintasi segmen LAN 1 (jika ada Switch L2, Switch hanya membaca MAC dan TIDAK mengurangi TTL IPv4).",
  },
  {
    label: "3. Routing di Router",
    activeNode: "R",
    activeEdge: "none",
    mac: "Frame LAN 1 dilepas (dekapsulasi L2)",
    ip: "192.168.10.10 → 192.168.20.20",
    ttl: 63,
    note: "Router memeriksa tabel routing, mengurangi TTL 64 → 63, dan memperbarui checksum header IPv4. Alamat IP asal/tujuan TETAP (tanpa NAT).",
  },
  {
    label: "4. Frame LAN 2 Baru",
    activeNode: "R-B",
    activeEdge: "right",
    mac: "MAC R-out → MAC B (BARU)",
    ip: "192.168.10.10 → 192.168.20.20",
    ttl: 63,
    note: "Router membungkus ulang paket IP dengan header Ethernet BARU memakai MAC sumber interface keluar (R-out) dan MAC tujuan Host B.",
  },
  {
    label: "5. Diterima Host B",
    activeNode: "B",
    activeEdge: "none",
    mac: "MAC B cocok → dekapsulasi",
    ip: "192.168.10.10 → 192.168.20.20",
    ttl: 63,
    note: "Host B memverifikasi FCS frame, membaca paket IPv4 dan segmen transport, lalu menyerahkan payload ke aplikasi.",
  },
] as const;

function PacketInteractive({ title, alt }: { title: string; alt: string }) {
  const [step, setStep] = useState(0);
  const current = PACKET_STEPS[step];

  return (
    <div className="diag-interactive">
      <div className="diag-controls">
        <button type="button" className="chip-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          ← Sebelumnya
        </button>
        <button
          type="button"
          className="chip-btn chip-btn-active"
          disabled={step === PACKET_STEPS.length - 1}
          onClick={() => setStep((s) => Math.min(PACKET_STEPS.length - 1, s + 1))}
        >
          Berikutnya →
        </button>
        <button type="button" className="chip-btn" onClick={() => setStep(0)}>
          Reset
        </button>
        <span className="mono text-sm muted">Tahap {step + 1}/{PACKET_STEPS.length}</span>
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 740 205" width={740} height={205} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <line x1="132" y1="74" x2="312" y2="74" className={current.activeEdge === "left" ? "edge-line edge-active" : "edge-line"} />
          <line x1="428" y1="74" x2="608" y2="74" className={current.activeEdge === "right" ? "edge-line edge-active" : "edge-line"} />

          <g transform="translate(80, 74)" role="button" tabIndex={0} className="diag-clickable" onClick={() => setStep(0)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(0); } }}>
            <rect x="-52" y="-26" width="104" height="52" rx="8" className={current.activeNode === "A" || current.activeNode === "A-R" ? "node-box node-selected" : "node-box"} />
            <text y="-4" textAnchor="middle" className="node-title">Host A</text>
            <text y="13" textAnchor="middle" className="node-meta mono">192.168.10.10</text>
          </g>
          <g transform="translate(370, 74)" role="button" tabIndex={0} className="diag-clickable" onClick={() => setStep(2)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(2); } }}>
            <rect x="-58" y="-28" width="116" height="56" rx="8" className={current.activeNode === "R" ? "node-box node-selected" : "node-box node-endpoint"} />
            <text y="-6" textAnchor="middle" className="node-title">Router</text>
            <text y="12" textAnchor="middle" className="node-role">TTL 64 → 63</text>
          </g>
          <g transform="translate(660, 74)" role="button" tabIndex={0} className="diag-clickable" onClick={() => setStep(4)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(4); } }}>
            <rect x="-52" y="-26" width="104" height="52" rx="8" className={current.activeNode === "B" || current.activeNode === "R-B" ? "node-box node-selected" : "node-box"} />
            <text y="-4" textAnchor="middle" className="node-title">Host B</text>
            <text y="13" textAnchor="middle" className="node-meta mono">192.168.20.20</text>
          </g>

          <g role="button" tabIndex={0} className="diag-clickable" onClick={() => setStep(1)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(1); } }}>
            <rect x="140" y="120" width="204" height="66" rx="6" className={step <= 1 ? "node-box node-selected" : "node-box"} />
            <text x="242" y="138" textAnchor="middle" className="node-title">Frame LAN 1</text>
            <text x="242" y="155" textAnchor="middle" className="node-meta mono">MAC: A → R-in</text>
            <text x="242" y="172" textAnchor="middle" className="node-meta mono">IP: A → B | TTL 64</text>
          </g>

          <g role="button" tabIndex={0} className="diag-clickable" onClick={() => setStep(3)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(3); } }}>
            <rect x="430" y="120" width="204" height="66" rx="6" className={step >= 3 ? "node-box node-selected" : "node-box node-path"} />
            <text x="532" y="138" textAnchor="middle" className="node-title">Frame LAN 2 (Baru)</text>
            <text x="532" y="155" textAnchor="middle" className="node-meta mono">MAC: R-out → B</text>
            <text x="532" y="172" textAnchor="middle" className="node-meta mono">IP: A → B | TTL 63</text>
          </g>
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <div className="row-inline">
          <span className="badge-info">{current.label}</span>
          <span className="badge-muted mono">L2: {current.mac}</span>
          <span className={current.ttl === 63 ? "badge-amber mono" : "badge-muted mono"}>L3: {current.ip} · TTL {current.ttl}</span>
        </div>
        <p className="text-sm">{current.note}</p>
      </div>
    </div>
  );
}

/* ---------- 4. ARP & Default Gateway Interactive Diagram ---------- */
function ArpInteractive({ title, alt }: { title: string; alt: string }) {
  const [target, setTarget] = useState<"local" | "remote">("local");
  const [step, setStep] = useState<0 | 1 | 2>(1);

  const targetIp = target === "local" ? "192.168.10.20 (Host B)" : "192.168.10.1 (Gateway)";
  const stepTexts = [
    target === "local"
      ? "Host A memeriksa mask /24: tujuan 192.168.10.20 berada di subnet yang sama (on-link). Cache ARP belum punya MAC Host B."
      : "Host A memeriksa mask /24: tujuan 192.168.20.20 berada di subnet lain. Next hop adalah Default Gateway 192.168.10.1, BUKAN mencari MAC host remote.",
    `Host A mengirim ARP Request BROADCAST (FF:FF:FF:FF:FF:FF): "Siapa pemilik ${targetIp}?". Switch membanjiri (flood) seluruh VLAN lokal, tetapi ARP berhenti di router.`,
    target === "local"
      ? "Host B membalas ARP Reply UNICAST dengan alamat MAC miliknya. Host A menyimpan pemetaan ke ARP cache lalu mengirim frame data."
      : "Gateway (.10.1) membalas ARP Reply UNICAST dengan MAC interface LAN-nya. Host A menyimpan MAC gateway ke ARP cache untuk meneruskan paket ke subnet lain.",
  ];

  return (
    <div className="diag-interactive">
      <div className="diag-controls">
        <button
          type="button"
          aria-pressed={target === "local"}
          className={target === "local" ? "chip-btn chip-btn-active" : "chip-btn"}
          onClick={() => { setTarget("local"); setStep(1); }}
        >
          Tujuan Satu Subnet (.10.20)
        </button>
        <button
          type="button"
          aria-pressed={target === "remote"}
          className={target === "remote" ? "chip-btn chip-btn-active" : "chip-btn"}
          onClick={() => { setTarget("remote"); setStep(1); }}
        >
          Tujuan Subnet Lain (via Gateway .10.1)
        </button>
        <span className="muted text-sm">|</span>
        {(["1. Cek Rute", "2. ARP Request", "3. ARP Reply"] as const).map((lbl, idx) => (
          <button
            key={lbl}
            type="button"
            aria-pressed={step === idx}
            className={step === idx ? "chip-btn chip-btn-active" : "chip-btn"}
            onClick={() => setStep(idx as 0 | 1 | 2)}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 720 205" width={720} height={205} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="20" y="16" width="490" height="172" rx="10" className="diag-zone" />
          <text x="36" y="36" className="diag-zone-label">Batas Broadcast ARP (VLAN / Subnet Lokal 192.168.10.0/24)</text>

          <line x1="125" y1="108" x2="235" y2="108" className={step === 1 ? "edge-line edge-arp" : step === 2 ? "edge-line edge-active" : "edge-line"} />
          <line
            x1="335"
            y1="108"
            x2="415"
            y2="76"
            className={step === 1 ? "edge-line edge-arp" : step === 2 && target === "local" ? "edge-line edge-active" : "edge-line"}
          />
          <line
            x1="335"
            y1="108"
            x2="415"
            y2="144"
            className={step === 1 ? "edge-line edge-arp" : step === 2 && target === "remote" ? "edge-line edge-active" : "edge-line"}
          />
          <line x1="505" y1="144" x2="575" y2="144" className="edge-line" />

          <g transform="translate(76, 108)">
            <rect x="-48" y="-24" width="96" height="48" rx="8" className={step === 0 ? "node-box node-selected" : "node-box node-endpoint"} />
            <text y="-3" textAnchor="middle" className="node-title">Host A</text>
            <text y="13" textAnchor="middle" className="node-meta mono">.10.10</text>
          </g>
          <g transform="translate(285, 108)">
            <rect x="-50" y="-24" width="100" height="48" rx="8" className={step === 1 ? "node-box node-selected" : "node-box"} />
            <text y="-3" textAnchor="middle" className="node-title">Switch</text>
            <text y="13" textAnchor="middle" className="node-role">{step === 1 ? "Flood Broadcast" : "Forward Unicast"}</text>
          </g>
          <g transform="translate(460, 74)">
            <rect x="-45" y="-22" width="90" height="44" rx="8" className={target === "local" && step === 2 ? "node-box node-selected" : "node-box"} />
            <text y="-3" textAnchor="middle" className="node-title">Host B</text>
            <text y="12" textAnchor="middle" className="node-meta mono">Lokal .10.20</text>
          </g>
          <g transform="translate(460, 144)">
            <rect x="-45" y="-22" width="90" height="44" rx="8" className={target === "remote" && step === 2 ? "node-box node-selected" : "node-box node-path"} />
            <text y="-3" textAnchor="middle" className="node-title">Gateway</text>
            <text y="12" textAnchor="middle" className="node-meta mono">Remote .10.1</text>
          </g>
          <g transform="translate(636, 144)">
            <rect x="-60" y="-24" width="120" height="48" rx="8" className="node-box" />
            <text y="-3" textAnchor="middle" className="node-title">Subnet Lain</text>
            <text y="12" textAnchor="middle" className="node-role">ARP tidak lewat</text>
          </g>
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <div className="row-inline">
          <span className={step === 1 ? "badge-amber" : "badge-info"}>
            {step === 0 ? "Keputusan Rute" : step === 1 ? "ARP Request · Broadcast" : "ARP Reply · Unicast"}
          </span>
          <span className="badge-muted mono">Target ARP: {targetIp}</span>
        </div>
        <p className="text-sm">{stepTexts[step]}</p>
      </div>
    </div>
  );
}

/* ---------- 5A. IPv4 & CIDR Interactive Bit Map ---------- */
function SubnetBitMapInteractive({ title, alt }: { title: string; alt: string }) {
  const [prefix, setPrefix] = useState(26);
  const [bits, setBits] = useState<number[]>([1, 0, 0, 0, 0, 0, 1, 0]); // 130

  const prefixInLastOctet = prefix - 24;
  const hostBits = 32 - prefix;
  const blockSize = 2 ** hostBits;
  const lastOctet = bits.reduce((acc, b, idx) => acc + (b ? 2 ** (7 - idx) : 0), 0);
  const maskLast = prefixInLastOctet === 0 ? 0 : 256 - blockSize;
  const networkLast = Math.floor(lastOctet / blockSize) * blockSize;
  const broadcastLast = networkLast + blockSize - 1;
  const usable = hostBits <= 1 ? blockSize : blockSize - 2;

  function toggleBit(idx: number) {
    setBits((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)));
  }

  return (
    <div className="diag-interactive">
      <div className="diag-controls" role="group" aria-label="Pilih panjang prefix CIDR">
        <span className="muted text-sm">Prefix:</span>
        {[24, 25, 26, 27, 28, 29, 30].map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={prefix === p}
            className={prefix === p ? "chip-btn chip-btn-active mono" : "chip-btn mono"}
            onClick={() => setPrefix(p)}
          >
            /{p}
          </button>
        ))}
        <button
          type="button"
          className="chip-btn"
          onClick={() => { setPrefix(26); setBits([1, 0, 0, 0, 0, 0, 1, 0]); }}
        >
          Reset (.130/26)
        </button>
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 700 192" width={700} height={192} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <text x="24" y="26" className="node-title mono">
            IPv4 192.168.10.{lastOctet}/{prefix} — Mask 255.255.255.{maskLast}
          </text>
          <text x="24" y="46" className="node-role">
            Klik bit octet ke-4 di bawah untuk membalik 0 ↔ 1 dan melihat perubahan Network &amp; Broadcast secara langsung:
          </text>

          {bits.map((bit, idx) => {
            const x = 32 + idx * 78;
            const isPrefix = idx < prefixInLastOctet;
            const weight = 2 ** (7 - idx);
            return (
              <g
                key={idx}
                transform={`translate(${x}, 66)`}
                role="button"
                tabIndex={0}
                aria-pressed={bit === 1}
                aria-label={`Bit bobot ${weight} (${isPrefix ? "prefix" : "host"}), nilai saat ini ${bit}`}
                className="diag-clickable"
                onClick={() => toggleBit(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleBit(idx);
                  }
                }}
              >
                <rect
                  width="68"
                  height="48"
                  rx="6"
                  className={isPrefix ? "node-box node-endpoint" : "node-box"}
                />
                <text x="34" y="24" textAnchor="middle" className="node-title mono">{bit}</text>
                <text x="34" y="41" textAnchor="middle" className="node-meta mono">{isPrefix ? "Prefix" : "Host"}</text>
                <text x="34" y="66" textAnchor="middle" className="node-meta mono">{weight}</text>
              </g>
            );
          })}

          {prefixInLastOctet > 0 && (
            <>
              <rect x="32" y="152" width={prefixInLastOctet * 78 - 10} height="24" rx="4" className="diag-zone-alt" />
              <text x={32 + (prefixInLastOctet * 78 - 10) / 2} y="168" textAnchor="middle" className="node-role">
                {prefixInLastOctet} bit prefix
              </text>
            </>
          )}
          <rect
            x={32 + prefixInLastOctet * 78}
            y="152"
            width={Math.max(68, (8 - prefixInLastOctet) * 78 - 10)}
            height="24"
            rx="4"
            className="diag-zone"
          />
          <text
            x={32 + prefixInLastOctet * 78 + Math.max(68, (8 - prefixInLastOctet) * 78 - 10) / 2}
            y="168"
            textAnchor="middle"
            className="node-role"
          >
            {hostBits} bit host ({blockSize} alamat · {usable} host)
          </text>
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <div className="row-inline">
          <span className="badge-info mono">Network: 192.168.10.{networkLast}/{prefix}</span>
          <span className="badge-muted mono">Broadcast: 192.168.10.{broadcastLast}</span>
          <span className="badge-muted mono">Usable: .{networkLast + 1} – .{broadcastLast - 1} ({usable} host)</span>
        </div>
        <p className="text-sm muted">
          Octet ke-4 = <strong className="mono">{bits.join("")}</strong> = <strong className="mono">{lastOctet}</strong>.
          Mengubah bit <strong>Host</strong> tidak mengubah alamat Network, sedangkan mengubah bit <strong>Prefix</strong> memindahkan alamat ke blok subnet lain.
        </p>
      </div>
    </div>
  );
}

/* ---------- 5B. Subnetting /24 Block Split Interactive ---------- */
function SubnetSplitInteractive({ title, alt }: { title: string; alt: string }) {
  const [prefix, setPrefix] = useState<25 | 26 | 27>(26);
  const [selectedBlock, setSelectedBlock] = useState(2);

  const count = 2 ** (prefix - 24);
  const size = 256 / count;
  const usable = size - 2;
  const safeIdx = Math.min(selectedBlock, count - 1);
  const maskLast = 256 - size;

  const blocks = Array.from({ length: count }, (_, idx) => {
    const start = idx * size;
    const end = start + size - 1;
    return { idx, start, end, firstHost: start + 1, lastHost: end - 1 };
  });

  const picked = blocks[safeIdx];
  const cols = count === 2 ? 2 : 4;
  const rows = Math.ceil(count / cols);
  const cardW = count === 2 ? 334 : 160;
  const gap = 12;
  const svgH = 54 + rows * 104 + (rows - 1) * 12;

  return (
    <div className="diag-interactive">
      <div className="diag-controls" role="group" aria-label="Pilih ukuran pembagian subnet">
        <span className="muted text-sm">Bagi 192.168.10.0/24 menjadi:</span>
        {([25, 26, 27] as const).map((p) => {
          const n = 2 ** (p - 24);
          return (
            <button
              key={p}
              type="button"
              aria-pressed={prefix === p}
              className={prefix === p ? "chip-btn chip-btn-active mono" : "chip-btn mono"}
              onClick={() => { setPrefix(p); setSelectedBlock(0); }}
            >
              {n} blok /{p}
            </button>
          );
        })}
      </div>

      <div className="diagram-scroll">
        <svg viewBox={`0 0 720 ${svgH}`} width={720} height={svgH} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <text x="20" y="26" className="node-title">
            Pembagian 192.168.10.0/24 menjadi {count} blok /{prefix} (ukuran {size}, {usable} host konvensional)
          </text>
          {blocks.map((block) => {
            const col = block.idx % cols;
            const row = Math.floor(block.idx / cols);
            const x = 20 + col * (cardW + gap);
            const y = 44 + row * 116;
            const active = block.idx === safeIdx;
            return (
              <g
                key={block.idx}
                transform={`translate(${x}, ${y})`}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={`Pilih Subnet ${block.idx + 1}, .${block.start}/${prefix}`}
                className="diag-clickable"
                onClick={() => setSelectedBlock(block.idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedBlock(block.idx);
                  }
                }}
              >
                <rect width={cardW} height="96" rx="8" className={active ? "node-box node-selected" : "node-box"} />
                <text x={cardW / 2} y="24" textAnchor="middle" className="node-title mono">Subnet {block.idx + 1}</text>
                <text x={cardW / 2} y="44" textAnchor="middle" className="node-meta mono">.{block.start}/{prefix}</text>
                <text x={cardW / 2} y="64" textAnchor="middle" className="node-role">Blok: .{block.start} – .{block.end}</text>
                <text x={cardW / 2} y="82" textAnchor="middle" className="node-role">Host: .{block.firstHost} – .{block.lastHost}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <div className="row-inline">
          <span className="badge-info mono">Subnet {picked.idx + 1}: 192.168.10.{picked.start}/{prefix}</span>
          <span className="badge-muted mono">Mask: 255.255.255.{maskLast}</span>
          <span className="badge-muted mono">Broadcast: 192.168.10.{picked.end}</span>
        </div>
        <p className="text-sm muted">
          Rentang host layak pakai: <strong className="mono">192.168.10.{picked.firstHost} – 192.168.10.{picked.lastHost}</strong> ({usable} alamat). Alamat pertama ({picked.start}) adalah network address dan terakhir ({picked.end}) adalah directed broadcast.
        </p>
      </div>
    </div>
  );
}

/* ---------- 6. TCP Handshake vs UDP Interactive ---------- */
const TCP_STEPS = [
  { label: "1. SYN", clientState: "SYN_SENT", serverState: "LISTEN", detail: "Client memilih initial sequence number (seq=1000) dan mengirim flag SYN untuk memulai sinkronisasi koneksi." },
  { label: "2. SYN+ACK", clientState: "SYN_SENT", serverState: "SYN_RCVD", detail: "Server menyetujui koneksi, memilih seq=7000 sendiri, dan mengakui seq Client dengan ack=1001 (x+1)." },
  { label: "3. ACK", clientState: "ESTABLISHED", serverState: "ESTABLISHED", detail: "Client membalas ACK dengan ack=7001 (y+1). Kedua sisi kini berada di state ESTABLISHED." },
  { label: "4. Data", clientState: "ESTABLISHED", serverState: "ESTABLISHED", detail: "Pertukaran byte berurutan dimulai dengan sequence number, ACK, retransmission, dan flow control." },
] as const;

function TcpInteractive({ title, alt }: { title: string; alt: string }) {
  const [proto, setProto] = useState<"tcp" | "udp">("tcp");
  const [step, setStep] = useState(2);

  return (
    <div className="diag-interactive">
      <div className="diag-controls">
        <button type="button" aria-pressed={proto === "tcp"} className={proto === "tcp" ? "chip-btn chip-btn-active" : "chip-btn"} onClick={() => setProto("tcp")}>
          TCP (Three-Way Handshake)
        </button>
        <button type="button" aria-pressed={proto === "udp"} className={proto === "udp" ? "chip-btn chip-btn-active" : "chip-btn"} onClick={() => setProto("udp")}>
          Bandingkan: UDP
        </button>
        {proto === "tcp" && (
          <>
            <span className="muted text-sm">|</span>
            {TCP_STEPS.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={step === idx}
                className={step === idx ? "chip-btn chip-btn-active" : "chip-btn"}
                onClick={() => setStep(idx)}
              >
                {s.label}
              </button>
            ))}
          </>
        )}
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 660 225" width={660} height={225} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="34" y="14" width="140" height="44" rx="8" className="node-box node-endpoint" />
          <text x="104" y="33" textAnchor="middle" className="node-title">Client</text>
          <text x="104" y="49" textAnchor="middle" className="node-meta mono">
            {proto === "tcp" ? TCP_STEPS[step].clientState : "Stateless (UDP)"}
          </text>

          <rect x="486" y="14" width="140" height="44" rx="8" className="node-box node-path" />
          <text x="556" y="33" textAnchor="middle" className="node-title">Server</text>
          <text x="556" y="49" textAnchor="middle" className="node-meta mono">
            {proto === "tcp" ? TCP_STEPS[step].serverState : "Listen Port UDP"}
          </text>

          <line x1="104" y1="58" x2="104" y2="212" className="edge-line" />
          <line x1="556" y1="58" x2="556" y2="212" className="edge-line" />

          {proto === "tcp" ? (
            <>
              <line x1="112" y1="88" x2="548" y2="98" className={step === 0 ? "edge-line edge-active" : step > 0 ? "edge-line edge-done" : "edge-line"} />
              <text x="330" y="82" textAnchor="middle" className="node-meta mono">1. SYN (seq = 1000) →</text>

              <line x1="548" y1="128" x2="112" y2="138" className={step === 1 ? "edge-line edge-active" : step > 1 ? "edge-line edge-done" : "edge-line"} />
              <text x="330" y="122" textAnchor="middle" className="node-meta mono">← 2. SYN+ACK (seq = 7000, ack = 1001)</text>

              <line x1="112" y1="168" x2="548" y2="178" className={step === 2 ? "edge-line edge-active" : step > 2 ? "edge-line edge-done" : "edge-line"} />
              <text x="330" y="162" textAnchor="middle" className="node-meta mono">3. ACK (ack = 7001) — ESTABLISHED →</text>

              <line x1="112" y1="202" x2="548" y2="202" className={step === 3 ? "edge-line edge-active" : "edge-line"} strokeDasharray="6 4" />
              <text x="330" y="196" textAnchor="middle" className="node-meta">4. Pertukaran Data Dua Arah (terurut &amp; andal)</text>
            </>
          ) : (
            <>
              <line x1="112" y1="104" x2="548" y2="114" className="edge-line edge-arp" />
              <text x="330" y="96" textAnchor="middle" className="node-meta mono">Datagram UDP #1 (langsung kirim tanpa handshake) →</text>

              <line x1="112" y1="146" x2="548" y2="156" className="edge-line edge-arp" />
              <text x="330" y="138" textAnchor="middle" className="node-meta mono">Datagram UDP #2 (tanpa ACK/urutan bawaan) →</text>

              <line x1="548" y1="186" x2="112" y2="196" className="edge-line edge-active" />
              <text x="330" y="178" textAnchor="middle" className="node-meta mono">← Respons aplikasi (jika protokol aplikasi membutuhkannya)</text>
            </>
          )}
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        {proto === "tcp" ? (
          <p className="text-sm"><strong>Tahap {TCP_STEPS[step].label}:</strong> {TCP_STEPS[step].detail}</p>
        ) : (
          <p className="text-sm">
            <strong>UDP bersifat connectionless:</strong> tidak ada SYN/ACK dan tidak ada retransmission bawaan. Protokol seperti QUIC (HTTP/3) membangun keandalan sendiri di atas UDP.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- 7. DNS Resolution Interactive ---------- */
const DNS_MISS_STEPS = [
  { label: "1. Query ke Resolver", edge: "c-r", node: "resolver", text: "Client menanyakan record A untuk contoh.test ke Recursive Resolver yang dikonfigurasi." },
  { label: "2. Tanya Root (.)", edge: "r-root", node: "root", text: "Cache kosong (miss). Resolver menghubungi Root Server (.) dan menerima rujukan (referral) server TLD." },
  { label: "3. Tanya TLD", edge: "r-tld", node: "tld", text: "Resolver menanyai TLD Server (.test/.id/.com) dan mendapat rujukan Authoritative Name Server." },
  { label: "4. Tanya Authoritative", edge: "r-auth", node: "auth", text: "Authoritative NS menjawab dengan record A (mis. 192.0.2.10) beserta nilai TTL untuk caching." },
  { label: "5. Simpan Cache & Balas", edge: "c-r", node: "client", text: "Resolver menyimpan jawaban ke cache sesuai TTL lalu mengembalikan alamat IPv4 ke Client." },
] as const;

const DNS_HIT_STEPS = [
  { label: "1. Query ke Resolver", edge: "c-r", node: "resolver", text: "Client menanyakan contoh.test ke Recursive Resolver." },
  { label: "2. Cache Hit!", edge: "c-r", node: "client", text: "TTL cache masih berlaku! Resolver langsung menjawab 192.0.2.10 tanpa perlu menghubungi Root, TLD, atau Authoritative." },
] as const;

function DnsInteractive({ title, alt }: { title: string; alt: string }) {
  const [mode, setMode] = useState<"miss" | "hit">("miss");
  const [step, setStep] = useState(0);
  const steps = mode === "miss" ? DNS_MISS_STEPS : DNS_HIT_STEPS;
  const current = steps[Math.min(step, steps.length - 1)];

  return (
    <div className="diag-interactive">
      <div className="diag-controls">
        <button type="button" aria-pressed={mode === "miss"} className={mode === "miss" ? "chip-btn chip-btn-active" : "chip-btn"} onClick={() => { setMode("miss"); setStep(0); }}>
          Cache Miss (Recursive Penuh)
        </button>
        <button type="button" aria-pressed={mode === "hit"} className={mode === "hit" ? "chip-btn chip-btn-active" : "chip-btn"} onClick={() => { setMode("hit"); setStep(1); }}>
          Cache Hit (Cepat)
        </button>
        <span className="muted text-sm">|</span>
        <button type="button" className="chip-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>←</button>
        <button type="button" className="chip-btn" disabled={step >= steps.length - 1} onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}>→</button>
        <span className="mono text-sm muted">{current.label}</span>
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 740 205" width={740} height={205} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <line x1="130" y1="100" x2="210" y2="100" className={current.edge === "c-r" ? "edge-line edge-active" : "edge-line"} />
          <line x1="350" y1="100" x2="430" y2="48" className={current.edge === "r-root" ? "edge-line edge-active" : "edge-line"} />
          <line x1="350" y1="100" x2="430" y2="100" className={current.edge === "r-tld" ? "edge-line edge-active" : "edge-line"} />
          <line x1="350" y1="100" x2="430" y2="152" className={current.edge === "r-auth" ? "edge-line edge-active" : "edge-line"} />

          <g transform="translate(72, 100)">
            <rect x="-56" y="-26" width="112" height="52" rx="8" className={current.node === "client" ? "node-box node-selected" : "node-box"} />
            <text y="-4" textAnchor="middle" className="node-title">Client</text>
            <text y="13" textAnchor="middle" className="node-role">Query nama</text>
          </g>
          <g transform="translate(280, 100)">
            <rect x="-70" y="-32" width="140" height="64" rx="8" className={current.node === "resolver" ? "node-box node-selected" : "node-box node-endpoint"} />
            <text y="-6" textAnchor="middle" className="node-title">Recursive Resolver</text>
            <text y="12" textAnchor="middle" className="node-role">{mode === "hit" ? "Cache valid!" : "Cek cache dulu"}</text>
          </g>
          <g transform="translate(560, 48)">
            <rect x="-126" y="-20" width="252" height="40" rx="6" className={current.node === "root" ? "node-box node-selected" : "node-box"} />
            <text y="4" textAnchor="middle" className="node-role">1. Root Server (.) → rujukan TLD</text>
          </g>
          <g transform="translate(560, 100)">
            <rect x="-126" y="-20" width="252" height="40" rx="6" className={current.node === "tld" ? "node-box node-selected" : "node-box"} />
            <text y="4" textAnchor="middle" className="node-role">2. TLD Server (.com/.id) → rujukan NS</text>
          </g>
          <g transform="translate(560, 152)">
            <rect x="-126" y="-20" width="252" height="40" rx="6" className={current.node === "auth" ? "node-box node-selected" : "node-box node-path"} />
            <text y="4" textAnchor="middle" className="node-role">3. Authoritative NS → Record A / AAAA</text>
          </g>
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <p className="text-sm"><strong>{current.label}:</strong> {current.text}</p>
      </div>
    </div>
  );
}

/* ---------- 8. DHCPv4 DORA Interactive ---------- */
const DORA_STEPS = [
  { key: "D", name: "1. DISCOVER", dir: "Client → Server", mode: "Broadcast 255.255.255.255", ports: "UDP 68 → 67", detail: "Client belum punya IP (0.0.0.0) dan menyiarkan pencarian DHCP server di segmen lokal." },
  { key: "O", name: "2. OFFER", dir: "Server → Client", mode: "Tawaran IP + Opsi", ports: "UDP 67 → 68", detail: "Server menawarkan alamat dari pool (mis. 192.168.10.110/24), gateway .10.1, DNS, dan lease time." },
  { key: "R", name: "3. REQUEST", dir: "Client → Server", mode: "Broadcast (memilih server)", ports: "UDP 68 → 67", detail: "Client memilih satu tawaran secara eksplisit agar DHCP server lain tahu tawarannya tidak dipilih." },
  { key: "A", name: "4. ACK", dir: "Server → Client", mode: "Konfirmasi Lease", ports: "UDP 67 → 68", detail: "Server mengonfirmasi alokasi; Client menerapkan IP, subnet mask, gateway, dan DNS pada interface-nya." },
] as const;

function DhcpInteractive({ title, alt }: { title: string; alt: string }) {
  const [step, setStep] = useState(0);
  const [relay, setRelay] = useState(false);
  const current = DORA_STEPS[step];

  return (
    <div className="diag-interactive">
      <div className="diag-controls">
        {DORA_STEPS.map((s, idx) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={step === idx}
            className={step === idx ? "chip-btn chip-btn-active" : "chip-btn"}
            onClick={() => setStep(idx)}
          >
            {s.name}
          </button>
        ))}
        <span className="muted text-sm">|</span>
        <button
          type="button"
          aria-pressed={relay}
          className={relay ? "chip-btn chip-btn-active" : "chip-btn"}
          onClick={() => setRelay((v) => !v)}
        >
          {relay ? "Mode: Via DHCP Relay ✓" : "Mode: Satu Subnet"}
        </button>
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 660 225" width={660} height={225} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="34" y="14" width="144" height="38" rx="8" className="node-box node-endpoint" />
          <text x="106" y="37" textAnchor="middle" className="node-title">DHCP Client (UDP 68)</text>

          {relay && (
            <>
              <rect x="275" y="14" width="110" height="38" rx="8" className="node-box node-selected" />
              <text x="330" y="37" textAnchor="middle" className="node-title">DHCP Relay</text>
              <line x1="330" y1="52" x2="330" y2="210" className="edge-line" strokeDasharray="4 4" />
            </>
          )}

          <rect x="480" y="14" width="148" height="38" rx="8" className="node-box node-path" />
          <text x="554" y="37" textAnchor="middle" className="node-title">DHCP Server (UDP 67)</text>

          <line x1="106" y1="52" x2="106" y2="210" className="edge-line" />
          <line x1="554" y1="52" x2="554" y2="210" className="edge-line" />

          <line x1="114" y1="82" x2="546" y2="90" className={step === 0 ? "edge-line edge-arp" : step > 0 ? "edge-line edge-done" : "edge-line"} />
          <text x="330" y="76" textAnchor="middle" className="node-meta mono">
            1. Discover ({relay ? "Broadcast → Relay Unicast" : "Broadcast 255.255.255.255"}) →
          </text>

          <line x1="546" y1="120" x2="114" y2="128" className={step === 1 ? "edge-line edge-active" : step > 1 ? "edge-line edge-done" : "edge-line"} />
          <text x="330" y="114" textAnchor="middle" className="node-meta mono">← 2. Offer (IP .10.110/24, GW .10.1, DNS)</text>

          <line x1="114" y1="158" x2="546" y2="166" className={step === 2 ? "edge-line edge-arp" : step > 2 ? "edge-line edge-done" : "edge-line"} />
          <text x="330" y="152" textAnchor="middle" className="node-meta mono">3. Request (memilih tawaran server) →</text>

          <line x1="546" y1="196" x2="114" y2="204" className={step === 3 ? "edge-line edge-active" : "edge-line"} />
          <text x="330" y="190" textAnchor="middle" className="node-meta mono">← 4. ACK (konfirmasi lease aktif)</text>
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <div className="row-inline">
          <span className="badge-info">{current.name}</span>
          <span className="badge-muted mono">{current.ports}</span>
          <span className="badge-muted">{current.mode}</span>
        </div>
        <p className="text-sm">{current.detail}</p>
        {relay && (
          <p className="text-sm muted">
            <strong>Mode Relay aktif:</strong> Router biasa tidak meneruskan broadcast DHCP. DHCP Relay (ip helper) menangkap broadcast lokal lalu meneruskannya secara unicast ke DHCP Server di subnet lain.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- 9. VLAN & Inter-VLAN Interactive ---------- */
type VlanMode = "broadcast" | "no-router" | "inter-vlan";

function VlanInteractive({ title, alt }: { title: string; alt: string }) {
  const [mode, setMode] = useState<VlanMode>("inter-vlan");

  const modeInfo: Record<VlanMode, { label: string; text: string }> = {
    broadcast: {
      label: "Broadcast VLAN 10 (Terisolasi)",
      text: "Broadcast dari Host A (VLAN 10) hanya tersebar di port VLAN 10. Host B pada VLAN 20 TIDAK menerimanya meskipun terhubung ke switch fisik yang sama.",
    },
    "no-router": {
      label: "Lintas VLAN Tanpa Router",
      text: "Trunk 802.1Q hanya membawa frame bertag lintas VLAN — trunk TIDAK melakukan routing. Tanpa fungsi Layer 3, Host A dan Host B tetap terpisah.",
    },
    "inter-vlan": {
      label: "Inter-VLAN via Router L3",
      text: "Frame Host A masuk port Access VLAN 10 → keluar Trunk dengan Tag 10 → Router (.10.1) merutekan ke (.20.1) → kembali lewat Trunk dengan Tag 20 → Switch melepas tag di port Access VLAN 20 ke Host B.",
    },
  };

  return (
    <div className="diag-interactive">
      <div className="diag-controls">
        {(Object.keys(modeInfo) as VlanMode[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={mode === k}
            className={mode === k ? "chip-btn chip-btn-active" : "chip-btn"}
            onClick={() => setMode(k)}
          >
            {modeInfo[k].label}
          </button>
        ))}
      </div>

      <div className="diagram-scroll">
        <svg viewBox="0 0 740 215" width={740} height={215} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="16" y="16" width="196" height="84" rx="8" className="diag-zone" />
          <text x="28" y="34" className="diag-zone-label">VLAN 10 · 192.168.10.0/24</text>
          <rect x="16" y="116" width="196" height="84" rx="8" className="diag-zone-alt" />
          <text x="28" y="134" className="diag-zone-label">VLAN 20 · 192.168.20.0/24</text>

          <line x1="196" y1="68" x2="295" y2="96" className={mode === "broadcast" ? "edge-line edge-arp" : "edge-line edge-active"} />
          <line x1="196" y1="166" x2="295" y2="122" className={mode === "inter-vlan" ? "edge-line edge-active" : "edge-line"} />
          <line
            x1="415"
            y1="110"
            x2="535"
            y2="110"
            className={mode === "inter-vlan" ? "edge-line edge-arp" : "edge-line"}
          />

          <g transform="translate(114, 68)">
            <rect x="-78" y="-20" width="156" height="40" rx="6" className="node-box node-selected" />
            <text y="4" textAnchor="middle" className="node-role">Host A (Access VLAN 10)</text>
          </g>
          <g transform="translate(114, 166)">
            <rect x="-78" y="-20" width="156" height="40" rx="6" className={mode === "inter-vlan" ? "node-box node-selected" : "node-box"} />
            <text y="4" textAnchor="middle" className="node-role">Host B (Access VLAN 20)</text>
          </g>
          <g transform="translate(355, 110)">
            <rect x="-60" y="-30" width="120" height="60" rx="8" className="node-box node-endpoint" />
            <text y="-6" textAnchor="middle" className="node-title">Switch L2</text>
            <text y="12" textAnchor="middle" className="node-role">Isolasi broadcast</text>
          </g>

          <text x="475" y="96" textAnchor="middle" className="node-meta mono">Trunk 802.1Q</text>
          <text x="475" y="128" textAnchor="middle" className="node-meta mono">
            {mode === "inter-vlan" ? "Tag 10 → ← Tag 20" : mode === "no-router" ? "Tanpa L3 Gateway" : "Terisolasi VLAN 10"}
          </text>

          <g transform="translate(624, 110)">
            <rect x="-86" y="-38" width="172" height="76" rx="8" className={mode === "inter-vlan" ? "node-box node-selected" : "node-box"} />
            <text y="-14" textAnchor="middle" className="node-title">
              {mode === "no-router" ? "Router Nonaktif" : "Router / L3 GW"}
            </text>
            <text y="4" textAnchor="middle" className="node-meta mono">VLAN 10: .10.1</text>
            <text y="20" textAnchor="middle" className="node-meta mono">VLAN 20: .20.1</text>
          </g>
        </svg>
      </div>

      <div className="diag-inspector" aria-live="polite">
        <p className="text-sm"><strong>{modeInfo[mode].label}:</strong> {modeInfo[mode].text}</p>
      </div>
    </div>
  );
}

function InteractiveDiagramBody({
  diagramKey,
  topicSlug,
  title,
  alt,
}: {
  diagramKey: BuiltinDiagramKey;
  topicSlug?: string;
  title: string;
  alt: string;
}) {
  switch (diagramKey) {
    case "topology":
      return <TopologyInteractive title={title} alt={alt} />;
    case "osi":
      return <OsiInteractive title={title} alt={alt} />;
    case "packet":
      return <PacketInteractive title={title} alt={alt} />;
    case "arp":
      return <ArpInteractive title={title} alt={alt} />;
    case "subnet": {
      const isBitMap = topicSlug === "ipv4-dan-cidr" || title.toLowerCase().includes("bit prefix");
      return isBitMap
        ? <SubnetBitMapInteractive title={title} alt={alt} />
        : <SubnetSplitInteractive title={title} alt={alt} />;
    }
    case "tcp":
      return <TcpInteractive title={title} alt={alt} />;
    case "dns":
      return <DnsInteractive title={title} alt={alt} />;
    case "dhcp":
      return <DhcpInteractive title={title} alt={alt} />;
    case "vlan":
      return <VlanInteractive title={title} alt={alt} />;
  }
}

export function BuiltinDiagram({
  diagramKey,
  topicSlug,
  title,
  alt,
  caption,
  source,
  compact = false,
  onOpenVisualTab,
}: Props) {
  return (
    <figure className={compact ? "diagram-card diagram-card-embedded" : "diagram-card"}>
      <div className="diagram-card-head">
        <div>
          <span className="badge-info">Ilustrasi Konseptual · Interaktif</span>
          <h4>{title}</h4>
        </div>
        <div className="row-inline">
          <span className="mono text-sm muted">diagram:{diagramKey}</span>
          {onOpenVisualTab && (
            <button type="button" className="chip-btn" onClick={onOpenVisualTab}>
              Buka di Tab Visual
            </button>
          )}
        </div>
      </div>

      <InteractiveDiagramBody diagramKey={diagramKey} topicSlug={topicSlug} title={title} alt={alt} />

      <figcaption className="diagram-meta">
        <p className="text-sm"><strong>Alternatif teks:</strong> {alt}</p>
        {!compact && caption && <p className="muted text-sm">{caption}</p>}
        {!compact && source && <p className="muted text-sm">Sumber: {source}</p>}
      </figcaption>
    </figure>
  );
}
