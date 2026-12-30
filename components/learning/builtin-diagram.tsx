"use client";

import type { BuiltinDiagramKey } from "../../lib/schemas/capture";

type Props = {
  diagramKey: BuiltinDiagramKey;
  topicSlug?: string;
  title: string;
  alt: string;
  caption?: string | null;
  source?: string | null;
};

function DiagramSvg({ diagramKey, topicSlug, title, alt }: {
  diagramKey: BuiltinDiagramKey;
  topicSlug?: string;
  title: string;
  alt: string;
}) {
  switch (diagramKey) {
    case "topology":
      return (
        <svg viewBox="0 0 720 210" width={720} height={210} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="16" y="14" width="445" height="182" rx="10" className="diag-zone" />
          <text x="30" y="34" className="diag-zone-label">LAN Kantor Kecil (Layer 2)</text>
          <rect x="488" y="14" width="216" height="182" rx="10" className="diag-zone-alt" />
          <text x="502" y="34" className="diag-zone-label">Jaringan Lain / WAN (Layer 3)</text>

          <line x1="126" y1="84" x2="225" y2="112" className="edge-line edge-active" />
          <line x1="126" y1="150" x2="225" y2="124" className="edge-line edge-active" />
          <line x1="335" y1="118" x2="395" y2="118" className="edge-line edge-active" />
          <line x1="280" y1="88" x2="280" y2="68" className="edge-line" />
          <line x1="450" y1="118" x2="525" y2="118" className="edge-line edge-active" />

          <g transform="translate(76, 82)">
            <rect x="-50" y="-22" width="100" height="44" rx="8" className="node-box" />
            <text y="-2" textAnchor="middle" className="node-title">PC A</text>
            <text y="13" textAnchor="middle" className="node-role">End Host</text>
          </g>
          <g transform="translate(76, 150)">
            <rect x="-50" y="-22" width="100" height="44" rx="8" className="node-box" />
            <text y="-2" textAnchor="middle" className="node-title">PC B</text>
            <text y="13" textAnchor="middle" className="node-role">End Host</text>
          </g>
          <g transform="translate(280, 118)">
            <rect x="-55" y="-26" width="110" height="52" rx="8" className="node-box node-endpoint" />
            <text y="-4" textAnchor="middle" className="node-title">Switch</text>
            <text y="13" textAnchor="middle" className="node-role">Forwarding MAC</text>
          </g>
          <g transform="translate(280, 56)">
            <rect x="-55" y="-14" width="110" height="28" rx="6" className="node-box" />
            <text y="4" textAnchor="middle" className="node-role">AP → Klien Wi-Fi</text>
          </g>
          <g transform="translate(425, 118)">
            <rect x="-42" y="-26" width="84" height="52" rx="8" className="node-box node-path" />
            <text y="-4" textAnchor="middle" className="node-title">Router</text>
            <text y="13" textAnchor="middle" className="node-role">Gateway L3</text>
          </g>
          <g transform="translate(596, 118)">
            <rect x="-72" y="-28" width="144" height="56" rx="8" className="node-box" />
            <text y="-4" textAnchor="middle" className="node-title">Subnet / ISP</text>
            <text y="14" textAnchor="middle" className="node-role">Routing antar-jaringan</text>
          </g>
        </svg>
      );

    case "osi": {
      const osi = [
        "7. Application",
        "6. Presentation",
        "5. Session",
        "4. Transport",
        "3. Network",
        "2. Data Link",
        "1. Physical",
      ];
      return (
        <svg viewBox="0 0 680 258" width={680} height={258} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <text x="150" y="22" textAnchor="middle" className="node-title">Model OSI (7 Lapisan)</text>
          <text x="510" y="22" textAnchor="middle" className="node-title">Model TCP/IP (4 Kelompok)</text>

          {osi.map((label, idx) => {
            const y = 34 + idx * 30;
            return (
              <g key={label}>
                <rect x="40" y={y} width="220" height="24" rx="5" className="node-box" />
                <text x="150" y={y + 16} textAnchor="middle" className="node-role">{label}</text>
              </g>
            );
          })}

          <rect x="390" y="34" width="240" height="84" rx="6" className="node-box node-endpoint" />
          <text x="510" y="72" textAnchor="middle" className="node-title">Application</text>
          <text x="510" y="90" textAnchor="middle" className="node-role">HTTP, DNS, DHCP, SSH</text>

          <rect x="390" y="124" width="240" height="24" rx="5" className="node-box node-path" />
          <text x="510" y="140" textAnchor="middle" className="node-role">Transport (TCP / UDP)</text>

          <rect x="390" y="154" width="240" height="24" rx="5" className="node-box node-path" />
          <text x="510" y="170" textAnchor="middle" className="node-role">Internet (IPv4 / IPv6 / ICMP)</text>

          <rect x="390" y="184" width="240" height="54" rx="6" className="node-box" />
          <text x="510" y="208" textAnchor="middle" className="node-title">Network Access</text>
          <text x="510" y="225" textAnchor="middle" className="node-role">Ethernet, Wi-Fi, Kabel/Serat</text>

          <line x1="260" y1="76" x2="390" y2="76" className="edge-line edge-active" />
          <line x1="260" y1="136" x2="390" y2="136" className="edge-line edge-active" />
          <line x1="260" y1="166" x2="390" y2="166" className="edge-line edge-active" />
          <line x1="260" y1="211" x2="390" y2="211" className="edge-line edge-active" />
        </svg>
      );
    }

    case "packet":
      return (
        <svg viewBox="0 0 740 205" width={740} height={205} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <line x1="100" y1="74" x2="370" y2="74" className="edge-line edge-active" />
          <line x1="370" y1="74" x2="640" y2="74" className="edge-line edge-active" />

          <g transform="translate(80, 74)">
            <rect x="-52" y="-26" width="104" height="52" rx="8" className="node-box" />
            <text y="-4" textAnchor="middle" className="node-title">Host A</text>
            <text y="13" textAnchor="middle" className="node-meta mono">192.168.10.10</text>
          </g>
          <g transform="translate(370, 74)">
            <rect x="-58" y="-28" width="116" height="56" rx="8" className="node-box node-endpoint" />
            <text y="-6" textAnchor="middle" className="node-title">Router</text>
            <text y="12" textAnchor="middle" className="node-role">TTL 64 → 63</text>
          </g>
          <g transform="translate(660, 74)">
            <rect x="-52" y="-26" width="104" height="52" rx="8" className="node-box" />
            <text y="-4" textAnchor="middle" className="node-title">Host B</text>
            <text y="13" textAnchor="middle" className="node-meta mono">192.168.20.20</text>
          </g>

          <rect x="148" y="120" width="196" height="64" rx="6" className="node-box" />
          <text x="246" y="138" textAnchor="middle" className="node-title">Frame LAN 1</text>
          <text x="246" y="155" textAnchor="middle" className="node-meta mono">MAC: A → R-in</text>
          <text x="246" y="172" textAnchor="middle" className="node-meta mono">IP: A → B | TTL 64</text>

          <rect x="438" y="120" width="196" height="64" rx="6" className="node-box node-path" />
          <text x="536" y="138" textAnchor="middle" className="node-title">Frame LAN 2 (Baru)</text>
          <text x="536" y="155" textAnchor="middle" className="node-meta mono">MAC: R-out → B</text>
          <text x="536" y="172" textAnchor="middle" className="node-meta mono">IP: A → B | TTL 63</text>
        </svg>
      );

    case "arp":
      return (
        <svg viewBox="0 0 720 205" width={720} height={205} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="20" y="16" width="490" height="172" rx="10" className="diag-zone" />
          <text x="36" y="36" className="diag-zone-label">Batas Broadcast ARP (VLAN / Subnet Lokal 192.168.10.0/24)</text>

          <line x1="125" y1="108" x2="235" y2="108" className="edge-line edge-arp" />
          <line x1="335" y1="108" x2="415" y2="76" className="edge-line edge-arp" />
          <line x1="335" y1="108" x2="415" y2="144" className="edge-line edge-arp" />
          <line x1="505" y1="144" x2="575" y2="144" className="edge-line" />

          <g transform="translate(76, 108)">
            <rect x="-48" y="-24" width="96" height="48" rx="8" className="node-box node-endpoint" />
            <text y="-3" textAnchor="middle" className="node-title">Host A</text>
            <text y="13" textAnchor="middle" className="node-meta mono">.10.10</text>
          </g>
          <g transform="translate(285, 108)">
            <rect x="-50" y="-24" width="100" height="48" rx="8" className="node-box" />
            <text y="-3" textAnchor="middle" className="node-title">Switch</text>
            <text y="13" textAnchor="middle" className="node-role">Flood VLAN</text>
          </g>
          <g transform="translate(460, 74)">
            <rect x="-45" y="-22" width="90" height="44" rx="8" className="node-box" />
            <text y="-3" textAnchor="middle" className="node-title">Host B</text>
            <text y="12" textAnchor="middle" className="node-meta mono">Lokal .10.20</text>
          </g>
          <g transform="translate(460, 144)">
            <rect x="-45" y="-22" width="90" height="44" rx="8" className="node-box node-path" />
            <text y="-3" textAnchor="middle" className="node-title">Gateway</text>
            <text y="12" textAnchor="middle" className="node-meta mono">Remote .10.1</text>
          </g>
          <g transform="translate(636, 144)">
            <rect x="-60" y="-24" width="120" height="48" rx="8" className="node-box" />
            <text y="-3" textAnchor="middle" className="node-title">Subnet Lain</text>
            <text y="12" textAnchor="middle" className="node-role">ARP tidak lewat</text>
          </g>
        </svg>
      );

    case "subnet": {
      const isBitMap = topicSlug === "ipv4-dan-cidr" || title.toLowerCase().includes("bit prefix");
      if (isBitMap) {
        const bits = ["1", "0", "0", "0", "0", "0", "1", "0"];
        return (
          <svg viewBox="0 0 700 185" width={700} height={185} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
            <text x="24" y="28" className="node-title">IPv4 192.168.10.130/26 — Mask 255.255.255.192</text>
            <text x="24" y="48" className="node-role">24 bit pertama (192.168.10) = Prefix jaringan · Octet ke-4 (130) dibagi 2 bit prefix + 6 bit host:</text>

            {bits.map((bit, idx) => {
              const x = 32 + idx * 78;
              const isPrefix = idx < 2;
              return (
                <g key={idx} transform={`translate(${x}, 68)`}>
                  <rect width="68" height="46" rx="6" className={isPrefix ? "node-box node-endpoint" : "node-box"} />
                  <text x="34" y="28" textAnchor="middle" className="node-title mono">{bit}</text>
                  <text x="34" y="64" textAnchor="middle" className="node-meta mono">{2 ** (7 - idx)}</text>
                </g>
              );
            })}

            <rect x="32" y="148" width="146" height="24" rx="4" className="diag-zone-alt" />
            <text x="105" y="164" textAnchor="middle" className="node-role">2 bit prefix (subnet)</text>
            <rect x="188" y="148" width="458" height="24" rx="4" className="diag-zone" />
            <text x="417" y="164" textAnchor="middle" className="node-role">6 bit host (2⁶ = 64 alamat; 62 host konvensional)</text>
          </svg>
        );
      }

      const blocks = [
        { range: ".0 – .63", net: ".0/26", usable: ".1 – .62" },
        { range: ".64 – .127", net: ".64/26", usable: ".65 – .126" },
        { range: ".128 – .191", net: ".128/26", usable: ".129 – .190" },
        { range: ".192 – .255", net: ".192/26", usable: ".193 – .254" },
      ];
      return (
        <svg viewBox="0 0 720 170" width={720} height={170} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <text x="20" y="26" className="node-title">Pembagian 192.168.10.0/24 menjadi empat blok /26 (masing-masing 64 alamat, 62 host)</text>
          {blocks.map((block, idx) => {
            const x = 20 + idx * 172;
            return (
              <g key={block.net} transform={`translate(${x}, 46)`}>
                <rect width="160" height="104" rx="8" className={idx === 2 ? "node-box node-endpoint" : "node-box"} />
                <text x="80" y="26" textAnchor="middle" className="node-title mono">Subnet {idx + 1}</text>
                <text x="80" y="48" textAnchor="middle" className="node-meta mono">{block.net}</text>
                <text x="80" y="70" textAnchor="middle" className="node-role">Blok: {block.range}</text>
                <text x="80" y="90" textAnchor="middle" className="node-role">Host: {block.usable}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case "tcp":
      return (
        <svg viewBox="0 0 660 205" width={660} height={205} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="44" y="18" width="120" height="36" rx="8" className="node-box node-endpoint" />
          <text x="104" y="41" textAnchor="middle" className="node-title">Client</text>
          <rect x="496" y="18" width="120" height="36" rx="8" className="node-box node-path" />
          <text x="556" y="41" textAnchor="middle" className="node-title">Server</text>

          <line x1="104" y1="54" x2="104" y2="188" className="edge-line" />
          <line x1="556" y1="54" x2="556" y2="188" className="edge-line" />

          <line x1="112" y1="84" x2="548" y2="96" className="edge-line edge-active" />
          <text x="330" y="78" textAnchor="middle" className="node-meta mono">1. SYN (seq = 1000) →</text>

          <line x1="548" y1="126" x2="112" y2="138" className="edge-line edge-active" />
          <text x="330" y="120" textAnchor="middle" className="node-meta mono">← 2. SYN+ACK (seq = 7000, ack = 1001)</text>

          <line x1="112" y1="168" x2="548" y2="180" className="edge-line edge-active" />
          <text x="330" y="162" textAnchor="middle" className="node-meta mono">3. ACK (ack = 7001) — Koneksi ESTABLISHED →</text>
        </svg>
      );

    case "dns":
      return (
        <svg viewBox="0 0 740 205" width={740} height={205} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <line x1="130" y1="100" x2="210" y2="100" className="edge-line edge-active" />
          <line x1="350" y1="100" x2="430" y2="48" className="edge-line" />
          <line x1="350" y1="100" x2="430" y2="100" className="edge-line edge-active" />
          <line x1="350" y1="100" x2="430" y2="152" className="edge-line" />

          <g transform="translate(72, 100)">
            <rect x="-56" y="-26" width="112" height="52" rx="8" className="node-box" />
            <text y="-4" textAnchor="middle" className="node-title">Client</text>
            <text y="13" textAnchor="middle" className="node-role">Query nama</text>
          </g>
          <g transform="translate(280, 100)">
            <rect x="-70" y="-32" width="140" height="64" rx="8" className="node-box node-endpoint" />
            <text y="-6" textAnchor="middle" className="node-title">Recursive Resolver</text>
            <text y="12" textAnchor="middle" className="node-role">Cek cache dulu</text>
          </g>
          <g transform="translate(560, 48)">
            <rect x="-126" y="-20" width="252" height="40" rx="6" className="node-box" />
            <text y="4" textAnchor="middle" className="node-role">1. Root Server (.) → rujukan TLD</text>
          </g>
          <g transform="translate(560, 100)">
            <rect x="-126" y="-20" width="252" height="40" rx="6" className="node-box" />
            <text y="4" textAnchor="middle" className="node-role">2. TLD Server (.com/.id) → rujukan NS</text>
          </g>
          <g transform="translate(560, 152)">
            <rect x="-126" y="-20" width="252" height="40" rx="6" className="node-box node-path" />
            <text y="4" textAnchor="middle" className="node-role">3. Authoritative NS → Record A / AAAA</text>
          </g>
        </svg>
      );

    case "dhcp":
      return (
        <svg viewBox="0 0 660 225" width={660} height={225} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="44" y="14" width="130" height="36" rx="8" className="node-box node-endpoint" />
          <text x="109" y="37" textAnchor="middle" className="node-title">DHCP Client</text>
          <rect x="486" y="14" width="130" height="36" rx="8" className="node-box node-path" />
          <text x="551" y="37" textAnchor="middle" className="node-title">DHCP Server</text>

          <line x1="109" y1="50" x2="109" y2="210" className="edge-line" />
          <line x1="551" y1="50" x2="551" y2="210" className="edge-line" />

          <line x1="117" y1="80" x2="543" y2="88" className="edge-line edge-arp" />
          <text x="330" y="74" textAnchor="middle" className="node-meta mono">1. Discover (Broadcast 255.255.255.255) →</text>

          <line x1="543" y1="118" x2="117" y2="126" className="edge-line edge-active" />
          <text x="330" y="112" textAnchor="middle" className="node-meta mono">← 2. Offer (tawaran IP, mask, gateway, DNS)</text>

          <line x1="117" y1="156" x2="543" y2="164" className="edge-line edge-arp" />
          <text x="330" y="150" textAnchor="middle" className="node-meta mono">3. Request (memilih tawaran server) →</text>

          <line x1="543" y1="194" x2="117" y2="202" className="edge-line edge-active" />
          <text x="330" y="188" textAnchor="middle" className="node-meta mono">← 4. ACK (konfirmasi lease IPv4)</text>
        </svg>
      );

    case "vlan":
      return (
        <svg viewBox="0 0 740 215" width={740} height={215} role="img" aria-label={`${title}. ${alt}`} className="diagram-svg">
          <rect x="16" y="16" width="196" height="84" rx="8" className="diag-zone" />
          <text x="28" y="34" className="diag-zone-label">VLAN 10 · 192.168.10.0/24</text>
          <rect x="16" y="116" width="196" height="84" rx="8" className="diag-zone-alt" />
          <text x="28" y="134" className="diag-zone-label">VLAN 20 · 192.168.20.0/24</text>

          <line x1="196" y1="68" x2="295" y2="96" className="edge-line edge-active" />
          <line x1="196" y1="166" x2="295" y2="122" className="edge-line edge-active" />
          <line x1="415" y1="110" x2="535" y2="110" className="edge-line edge-arp" />

          <g transform="translate(114, 68)">
            <rect x="-78" y="-20" width="156" height="40" rx="6" className="node-box" />
            <text y="4" textAnchor="middle" className="node-role">Host A (Access VLAN 10)</text>
          </g>
          <g transform="translate(114, 166)">
            <rect x="-78" y="-20" width="156" height="40" rx="6" className="node-box" />
            <text y="4" textAnchor="middle" className="node-role">Host B (Access VLAN 20)</text>
          </g>
          <g transform="translate(355, 110)">
            <rect x="-60" y="-30" width="120" height="60" rx="8" className="node-box node-endpoint" />
            <text y="-6" textAnchor="middle" className="node-title">Switch L2</text>
            <text y="12" textAnchor="middle" className="node-role">Isolasi broadcast</text>
          </g>

          <text x="475" y="96" textAnchor="middle" className="node-meta mono">Trunk 802.1Q</text>
          <text x="475" y="128" textAnchor="middle" className="node-meta mono">Tag 10 &amp; 20</text>

          <g transform="translate(624, 110)">
            <rect x="-86" y="-38" width="172" height="76" rx="8" className="node-box node-path" />
            <text y="-14" textAnchor="middle" className="node-title">Router / L3 GW</text>
            <text y="4" textAnchor="middle" className="node-meta mono">VLAN 10: .10.1</text>
            <text y="20" textAnchor="middle" className="node-meta mono">VLAN 20: .20.1</text>
          </g>
        </svg>
      );
  }
}

export function BuiltinDiagram({ diagramKey, topicSlug, title, alt, caption, source }: Props) {
  return (
    <figure className="diagram-card">
      <div className="diagram-card-head">
        <div>
          <span className="badge-info">Ilustrasi Konseptual</span>
          <h4>{title}</h4>
        </div>
        <span className="mono text-sm muted">diagram:{diagramKey}</span>
      </div>

      <div className="diagram-scroll">
        <DiagramSvg diagramKey={diagramKey} topicSlug={topicSlug} title={title} alt={alt} />
      </div>

      <figcaption className="diagram-meta">
        <p className="text-sm"><strong>Alternatif teks:</strong> {alt}</p>
        {caption && <p className="muted text-sm">{caption}</p>}
        {source && <p className="muted text-sm">Sumber: {source}</p>}
      </figcaption>
    </figure>
  );
}
