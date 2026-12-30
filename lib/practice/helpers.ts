import {
  type IPv4Exercise,
  type IPv4Result,
  type JourneyMode,
  type PacketJourney,
  parseIPv4,
} from "./netpath-practice-logic.ts";

export function formatIPv4Binary(ip: string): string {
  const value = parseIPv4(ip);
  return [24, 16, 8, 0]
    .map((shift) => (Math.floor(value / (2 ** shift)) % 256).toString(2).padStart(8, "0"))
    .join(".");
}

export function getIPv4BinaryBreakdown(result: IPv4Result) {
  return {
    ipBinary: formatIPv4Binary(result.ip),
    maskBinary: formatIPv4Binary(result.mask),
    networkBinary: formatIPv4Binary(result.network),
    lastBinary: formatIPv4Binary(result.lastAddress),
    prefixBits: result.prefix,
    hostBits: 32 - result.prefix,
  };
}

export function parsePrefixInput(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new RangeError("Masukkan panjang prefix IPv4 dari 0 sampai 32.");
  }
  if (!/^(0|[1-9][0-9]*)$/.test(trimmed)) {
    throw new RangeError("Prefix harus berupa bilangan bulat antara 0 dan 32 tanpa desimal atau karakter lain.");
  }
  const value = Number(trimmed);
  if (value < 0 || value > 32) {
    throw new RangeError("Prefix IPv4 harus berada pada rentang 0 sampai 32.");
  }
  return value;
}

export function parseNonNegativeIntegerInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^(0|[1-9][0-9]*)$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
}

export function getIPv4ContextInfo(result: IPv4Result): {
  badge: string;
  hostLabel: string;
  broadcastLabel: string;
  extraNote: string | null;
} {
  if (result.context === "POINT_TO_POINT") {
    return {
      badge: "Point-to-Point (/31 — RFC 3021)",
      hostLabel: "Alamat endpoint point-to-point",
      broadcastLabel: "Tidak berlaku pada /31 point-to-point",
      extraNote:
        "Pada /31 (RFC 3021), kedua alamat dipakai langsung oleh dua endpoint router tanpa rumus pengurangan 2 host.",
    };
  }
  if (result.context === "HOST_ROUTE") {
    return {
      badge: "Host Route (/32)",
      hostLabel: "Alamat host tunggal",
      broadcastLabel: "Tidak berlaku pada /32 host route",
      extraNote:
        "Prefix /32 menunjuk tepat satu host (misalnya loopback atau host route) tanpa rumus pengurangan 2 host.",
    };
  }
  if (result.prefix === 0) {
    return {
      badge: "Konvensional (/0 — Seluruh Ruang IPv4)",
      hostLabel: "Jumlah host konvensional (aljabar)",
      broadcastLabel: result.broadcast ?? "-",
      extraNote:
        "Catatan /0: hasil 4.294.967.296 total dan 4.294.967.294 konvensional adalah perhitungan aljabar semata. Tidak seluruh alamat dapat dialokasikan bebas ke host karena mencakup blok khusus IANA (private, loopback, link-local, multicast, dokumentasi, dan reserved).",
    };
  }
  return {
    badge: `Subnet IPv4 Konvensional (/${result.prefix})`,
    hostLabel: "Jumlah host usable",
    broadcastLabel: result.broadcast ?? "-",
    extraNote: null,
  };
}

export function stepJourneyIndex(
  currentIndex: number,
  totalSteps: number,
  action: "prev" | "next" | "reset",
): number {
  if (totalSteps <= 0) return 0;
  if (action === "reset") return 0;
  if (action === "prev") return Math.max(0, currentIndex - 1);
  return Math.min(totalSteps - 1, currentIndex + 1);
}

export function findPhysicalPath(
  edges: readonly { from: string; to: string }[],
  fromId: string,
  toId: string,
): string[] {
  if (fromId === toId) return [fromId];
  const adj = new Map<string, string[]>();
  for (const edge of edges) {
    const fromNeighbors = adj.get(edge.from) ?? [];
    fromNeighbors.push(edge.to);
    adj.set(edge.from, fromNeighbors);
    const toNeighbors = adj.get(edge.to) ?? [];
    toNeighbors.push(edge.from);
    adj.set(edge.to, toNeighbors);
  }
  const queue: string[][] = [[fromId]];
  const visited = new Set<string>([fromId]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    for (const neighbor of adj.get(current) ?? []) {
      if (neighbor === toId) return [...path, neighbor];
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }
  return [fromId];
}

export type PracticeLink = {
  tool: "subnet" | "packet";
  mode?: JourneyMode;
  label: string;
  description: string;
  href: string;
};

const SUBNET_SLUGS = new Set([
  "ipv4-dan-cidr",
  "subnetting-ipv4",
  "biner-dan-desimal",
  "vlsm",
  "agregasi-prefix",
  "alamat-ip-khusus",
]);

const PACKET_SLUGS = new Set([
  "mac-ip-arp-gateway",
  "enkapsulasi-dan-perjalanan-paket",
  "perangkat-dan-topologi",
  "model-osi-tcp-ip",
  "vlan-dan-inter-vlan",
  "routing-table",
]);

export function getPracticeLinksForTopic(topicId: string, topicSlug: string): PracticeLink[] {
  const links: PracticeLink[] = [];
  if (SUBNET_SLUGS.has(topicSlug)) {
    links.push({
      tool: "subnet",
      label: "Buka IPv4 Subnet Lab",
      description: "Hitung prefix /0–/32, lihat representasi biner, atau kerjakan latihan subnetting IPv4.",
      href: `/practice?tool=subnet&topicId=${encodeURIComponent(topicId)}`,
    });
  }
  if (PACKET_SLUGS.has(topicSlug)) {
    const preferredMode: JourneyMode = topicSlug === "mac-ip-arp-gateway" || topicSlug === "enkapsulasi-dan-perjalanan-paket"
      ? "CROSS_SUBNET"
      : "SAME_SUBNET";
    links.push({
      tool: "packet",
      mode: preferredMode,
      label: "Buka Simulasi Packet Journey",
      description: "Telusuri langkah ARP, frame Ethernet, perubahan MAC next hop, dan penurunan TTL pada router.",
      href: `/practice?tool=packet&mode=${preferredMode}&topicId=${encodeURIComponent(topicId)}`,
    });
  }
  return links;
}

export function buildSubnetCalculatorNoteDraft(result: IPv4Result): {
  title: string;
  bodyMarkdown: string;
  tagText: string;
} {
  const bin = getIPv4BinaryBreakdown(result);
  const broadcastText = result.broadcast ?? "Tidak berlaku";
  return {
    title: `Hasil IPv4 Subnet Lab: ${result.ip}/${result.prefix}`,
    tagText: "latihan, ipv4, subnetting",
    bodyMarkdown: [
      `## Perhitungan ${result.ip}/${result.prefix}`,
      "",
      `- **Subnet mask:** \`${result.mask}\` (\`${bin.maskBinary}\`)`,
      `- **Network address:** \`${result.network}\` (\`${bin.networkBinary}\`)`,
      `- **Broadcast address:** \`${broadcastText}\``,
      `- **Alamat awal – akhir:** \`${result.network}\` – \`${result.lastAddress}\``,
      `- **Rentang host:** \`${result.firstUsable}\` – \`${result.lastUsable}\``,
      `- **Total alamat:** ${result.totalAddresses.toLocaleString("id-ID")}`,
      `- **Jumlah alamat usable (${result.context}):** ${result.usableAddresses.toLocaleString("id-ID")}`,
      `- **IP biner:** \`${bin.ipBinary}\` (${bin.prefixBits} bit prefix, ${bin.hostBits} bit host)`,
      "",
      "### Catatan pemahaman",
      result.explanation,
    ].join("\n"),
  };
}

export function buildSubnetExerciseNoteDraft(
  exercise: IPv4Exercise,
  result: {
    correct: boolean;
    expected: IPv4Result;
    steps: string[];
  },
): { title: string; bodyMarkdown: string; tagText: string } {
  return {
    title: `Latihan Subnetting: ${exercise.ip}/${exercise.prefix}`,
    tagText: "latihan, subnetting",
    bodyMarkdown: [
      `## Soal: \`${exercise.ip}/${exercise.prefix}\``,
      "",
      `- **Status pemeriksaan:** ${result.correct ? "Semua jawaban tepat" : "Perlu diperiksa kembali"}`,
      `- **Subnet mask:** \`${result.expected.mask}\``,
      `- **Network:** \`${result.expected.network}\``,
      `- **Broadcast:** \`${result.expected.broadcast ?? "Tidak berlaku"}\``,
      `- **Rentang host:** \`${result.expected.firstUsable}\` – \`${result.expected.lastUsable}\``,
      `- **Jumlah host usable:** ${result.expected.usableAddresses}`,
      "",
      "### Langkah penyelesaian",
      ...result.steps.map((step) => `- ${step}`),
    ].join("\n"),
  };
}

export function buildPacketJourneyNoteDraft(
  journey: PacketJourney,
  stepIndex: number,
): { title: string; bodyMarkdown: string; tagText: string } {
  const step = journey.steps[stepIndex] ?? journey.steps[0];
  const scenarioLabel = journey.mode === "CROSS_SUBNET" ? "Antar-Subnet (dengan Router)" : "Satu Subnet (Lokal)";
  return {
    title: `Latihan Packet Journey: ${scenarioLabel}`,
    tagText: "latihan, packet-journey, arp",
    bodyMarkdown: [
      `## Skenario: ${scenarioLabel}`,
      "",
      `- **Langkah yang diamati (${stepIndex + 1}/${journey.steps.length}):** ${step.title}`,
      `- **Penjelasan:** ${step.explanation}`,
      step.frame
        ? `- **Frame Ethernet (L2):** \`${step.frame.sourceMac}\` → \`${step.frame.destinationMac}\``
        : "- **Frame Ethernet (L2):** Tidak ada pengiriman frame pada langkah internal ini.",
      step.packet
        ? `- **Paket IPv4 (L3):** \`${step.packet.sourceIp}\` → \`${step.packet.destinationIp}\`, TTL \`${step.packet.ttl}\``
        : "- **Paket IPv4 (L3):** Tidak ada paket IPv4 (langkah ARP / pesan Layer 2).",
      step.arp
        ? `- **Pesan ARP (${step.arp.operation}):** sender \`${step.arp.senderIp}\` (\`${step.arp.senderMac}\`) → target \`${step.arp.targetIp}\` (\`${step.arp.targetMac ?? "belum diketahui"}\`)`
        : "- **Pesan ARP:** Tidak aktif pada langkah ini.",
    ].join("\n"),
  };
}
