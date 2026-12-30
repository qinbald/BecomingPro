// NetPath Practical — logika pembelajaran murni, tanpa dependencies, DOM, DB atau network.
// Untuk Phase 1C. Integrasikan melalui komponen AGY; jangan mengubah hasil matematika.
// Referensi: RFC 4632, RFC 3021, IANA IPv4 Special-Purpose Registry,
// RFC 826 (ARP), RFC 1812 (IPv4 router). Model edukasi IPv4/Ethernet tanpa NAT.

export type IPv4Result = {
  ip: string;
  prefix: number;
  mask: string;
  network: string;
  lastAddress: string;
  broadcast: string | null;
  firstUsable: string;
  lastUsable: string;
  totalAddresses: number;
  usableAddresses: number;
  context: "CONVENTIONAL" | "POINT_TO_POINT" | "HOST_ROUTE";
  explanation: string;
};

const IPV4_SPACE = 2 ** 32;

export function parseIPv4(input: string): number {
  const text = input.trim();
  const parts = text.split(".");
  if (parts.length !== 4 || parts.some((p) => !/^(0|[1-9][0-9]{0,2})$/.test(p))) {
    throw new RangeError("IPv4 harus terdiri dari empat octet desimal tanpa notasi ambigu.");
  }
  const octets = parts.map(Number);
  if (octets.some((n) => n > 255)) {
    throw new RangeError("Setiap octet IPv4 harus berada antara 0 dan 255.");
  }
  return octets.reduce((value, octet) => value * 256 + octet, 0);
}

export function formatIPv4(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0 || value >= IPV4_SPACE) {
    throw new RangeError("Nilai IPv4 di luar rentang 32 bit unsigned.");
  }
  return [24, 16, 8, 0].map((shift) => Math.floor(value / (2 ** shift)) % 256).join(".");
}

export function calculateIPv4(ip: string, prefix: number): IPv4Result {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new RangeError("Prefix IPv4 harus bilangan bulat dari 0 sampai 32.");
  }
  const address = parseIPv4(ip);
  const total = 2 ** (32 - prefix);
  const network = Math.floor(address / total) * total;
  const last = network + total - 1;
  const conventional = prefix <= 30;
  const context = conventional ? "CONVENTIONAL" : prefix === 31 ? "POINT_TO_POINT" : "HOST_ROUTE";
  const explanation = conventional
    ? "Perhitungan subnet IPv4 konvensional: network dan directed broadcast dikecualikan. Hasil numerik bukan izin penugasan alamat; periksa jenis alamat, kebijakan dan platform."
    : prefix === 31
      ? "Dua alamat endpoint pada link point-to-point yang mendukung RFC 3021. Tidak ada directed broadcast subnet konvensional; jangan gunakan asumsi ini untuk LAN biasa."
      : "Satu alamat IPv4, misalnya host route /32. Bukan subnet LAN konvensional dan tidak punya directed broadcast subnet.";
  return {
    ip: formatIPv4(address),
    prefix,
    mask: formatIPv4(IPV4_SPACE - total),
    network: formatIPv4(network),
    lastAddress: formatIPv4(last),
    broadcast: conventional ? formatIPv4(last) : null,
    firstUsable: formatIPv4(conventional ? network + 1 : network),
    lastUsable: formatIPv4(conventional ? last - 1 : last),
    totalAddresses: total,
    usableAddresses: conventional ? total - 2 : total,
    context,
    explanation,
  };
}

export type IPv4Exercise = { ip: string; prefix: number; instruction: string };
export type IPv4ExerciseAnswer = {
  mask: string; network: string; broadcast: string; firstUsable: string; lastUsable: string; usableAddresses: number;
};
function nextInt(rng: () => number, max: number): number {
  const x = rng();
  if (!Number.isFinite(x) || x < 0 || x >= 1) throw new RangeError("RNG harus menghasilkan angka dalam [0,1).");
  return Math.floor(x * max);
}
export function createIPv4Exercise(rng: () => number = Math.random): IPv4Exercise {
  const prefix = 24 + nextInt(rng, 7);
  const ip = ["10", nextInt(rng, 256), nextInt(rng, 256), nextInt(rng, 256)].join(".");
  return { ip, prefix, instruction: "Hitung subnet mask, network, broadcast, host pertama, host terakhir dan jumlah host usable. Gunakan subnet IPv4 konvensional." };
}
export function checkIPv4Exercise(exercise: IPv4Exercise, submitted: IPv4ExerciseAnswer) {
  if (exercise.prefix < 24 || exercise.prefix > 30) throw new RangeError("Latihan ini hanya untuk prefix /24–/30.");
  const expected = calculateIPv4(exercise.ip, exercise.prefix);
  const matches = (value: string, target: string | null): boolean => {
    if (target === null) return false;
    try { return formatIPv4(parseIPv4(value)) === target; } catch { return false; }
  };
  const fields = {
    mask: matches(submitted.mask, expected.mask),
    network: matches(submitted.network, expected.network),
    broadcast: matches(submitted.broadcast, expected.broadcast),
    firstUsable: matches(submitted.firstUsable, expected.firstUsable),
    lastUsable: matches(submitted.lastUsable, expected.lastUsable),
    usableAddresses: Number.isInteger(submitted.usableAddresses) && submitted.usableAddresses === expected.usableAddresses,
  };
  return {
    fields, correct: Object.values(fields).every(Boolean), expected,
    steps: [
      "Host bits = " + (32 - expected.prefix),
      "Jumlah alamat = 2^" + (32 - expected.prefix) + " = " + expected.totalAddresses,
      "Network = alamat IP dibulatkan ke awal blok CIDR: " + expected.network,
      "Broadcast = alamat terakhir blok: " + expected.broadcast,
      "Host konvensional = " + expected.firstUsable + " sampai " + expected.lastUsable + " (" + expected.usableAddresses + " alamat).",
    ],
  };
}

export type JourneyMode = "SAME_SUBNET" | "CROSS_SUBNET";
export type NetworkFrame = { sourceMac: string; destinationMac: string };
export type IPv4Packet = { sourceIp: string; destinationIp: string; ttl: number };
export type ArpMessage = { operation: "REQUEST" | "REPLY"; senderIp: string; senderMac: string; targetIp: string; targetMac: string | null };
export type JourneyStep = {
  id: string;
  title: string;
  explanation: string;
  from: string;
  to: string;
  frame: NetworkFrame | null;
  packet: IPv4Packet | null;
  arp: ArpMessage | null;
};
export type JourneyNode = { id: string; label: string; role: "HOST" | "SWITCH" | "ROUTER"; ip?: string; mac?: string };
export type PacketJourney = {
  mode: JourneyMode;
  assumptions: string[];
  nodes: JourneyNode[];
  edges: { from: string; to: string }[];
  steps: JourneyStep[];
};

const A = { ip: "192.168.10.10", mac: "02:00:00:00:10:10" };
const LOCAL_B = { ip: "192.168.10.20", mac: "02:00:00:00:10:20" };
const REMOTE_B = { ip: "192.168.20.20", mac: "02:00:00:00:20:20" };
const R_IN = { ip: "192.168.10.1", mac: "02:00:00:00:10:01" };
const R_OUT = { ip: "192.168.20.1", mac: "02:00:00:00:20:01" };
const BROADCAST = "ff:ff:ff:ff:ff:ff";

export function createPacketJourney(mode: JourneyMode): PacketJourney {
  if (mode !== "SAME_SUBNET" && mode !== "CROSS_SUBNET") throw new RangeError("Mode perjalanan paket tidak dikenal.");
  const cross = mode === "CROSS_SUBNET";
  const B = cross ? REMOTE_B : LOCAL_B;
  const next = cross ? R_IN : B;
  const initial: IPv4Packet = { sourceIp: A.ip, destinationIp: B.ip, ttl: 64 };
  const frame1: NetworkFrame = { sourceMac: A.mac, destinationMac: next.mac };
  const frame2: NetworkFrame = { sourceMac: R_OUT.mac, destinationMac: B.mac };
  const afterRouting: IPv4Packet = { ...initial, ttl: 63 };
  const steps: JourneyStep[] = [
    { id: "select-route", title: "Host memilih rute", from: "A", to: "A", frame: null, packet: initial, arp: null,
      explanation: cross ? "IP tujuan berada di subnet lain. Default route mengarah ke gateway 192.168.10.1." : "IP tujuan berada pada subnet dan VLAN yang sama. Rute on-link dipilih." },
    { id: "arp-request", title: "ARP request pada LAN pertama", from: "A", to: "S1", frame: { sourceMac: A.mac, destinationMac: BROADCAST }, packet: null,
      arp: { operation: "REQUEST", senderIp: A.ip, senderMac: A.mac, targetIp: next.ip, targetMac: null },
      explanation: "Cache awal kosong. ARP broadcast mencari MAC next hop " + next.ip + ", bukan selalu MAC tujuan IP akhir. Switch menyebarkan broadcast dalam VLAN." },
    { id: "arp-reply", title: "ARP reply", from: cross ? "R" : "B", to: "A", frame: { sourceMac: next.mac, destinationMac: A.mac }, packet: null,
      arp: { operation: "REPLY", senderIp: next.ip, senderMac: next.mac, targetIp: A.ip, targetMac: A.mac },
      explanation: "Next hop membalas secara unicast dalam skenario ini. Host menyimpan pemetaan IPv4–MAC; switch mempelajari MAC sumber." },
    { id: "send-frame", title: "Host mengirim frame Ethernet", from: "A", to: "S1", frame: frame1, packet: initial, arp: null,
      explanation: "Frame memuat paket IPv4. MAC tujuan adalah next hop lokal, sementara IP tujuan tetap host B." },
    { id: "switch-forward", title: "Switch Layer 2 meneruskan frame", from: "S1", to: cross ? "R" : "B", frame: frame1, packet: initial, arp: null,
      explanation: "Switch menggunakan tabel MAC dalam VLAN untuk meneruskan frame. Switch tidak mengurangi TTL IPv4." },
  ];
  if (cross) {
    steps.push(
      { id: "route-forward", title: "Router memutuskan forwarding", from: "R", to: "R", frame: null, packet: afterRouting, arp: null,
        explanation: "Router melepas frame masuk, memilih rute ke LAN kedua, mengurangi TTL 64→63 dan memperbarui checksum header IPv4. IP sumber/tujuan tetap karena tidak ada NAT." },
      { id: "router-arp-request", title: "Router ARP pada LAN kedua", from: "R", to: "S2", frame: { sourceMac: R_OUT.mac, destinationMac: BROADCAST }, packet: null,
        arp: { operation: "REQUEST", senderIp: R_OUT.ip, senderMac: R_OUT.mac, targetIp: B.ip, targetMac: null },
        explanation: "Router belum mengetahui MAC B. Request broadcast hanya pada VLAN LAN kedua; tidak meneruskan broadcast ARP LAN pertama." },
      { id: "router-arp-reply", title: "Host B memberi MAC", from: "B", to: "R", frame: { sourceMac: B.mac, destinationMac: R_OUT.mac }, packet: null,
        arp: { operation: "REPLY", senderIp: B.ip, senderMac: B.mac, targetIp: R_OUT.ip, targetMac: R_OUT.mac },
        explanation: "B membalas ARP; router dapat membuat frame keluar yang benar." },
      { id: "new-frame", title: "Router membuat frame baru", from: "R", to: "S2", frame: frame2, packet: afterRouting, arp: null,
        explanation: "MAC sumber berubah ke interface keluar router; MAC tujuan sekarang B. Paket tetap dari IP A ke IP B, TTL 63." },
      { id: "switch2-forward", title: "Switch LAN kedua meneruskan frame", from: "S2", to: "B", frame: frame2, packet: afterRouting, arp: null,
        explanation: "Forwarding frame pada VLAN tujuan; TTL tetap 63." },
    );
  }
  steps.push({ id: "receive", title: "Host B menerima paket", from: "B", to: "B", frame: cross ? frame2 : frame1, packet: cross ? afterRouting : initial, arp: null,
    explanation: "B menerima frame, memproses paket IPv4 dan menyerahkan payload ke protokol lapisan atas sesuai header." });
  const nodes: JourneyNode[] = [
    { id: "A", label: "Host A", role: "HOST", ...A },
    { id: "S1", label: "Switch LAN 1", role: "SWITCH" },
    ...(cross ? [{ id: "R", label: "Router", role: "ROUTER" as const }, { id: "S2", label: "Switch LAN 2", role: "SWITCH" as const }] : []),
    { id: "B", label: "Host B", role: "HOST", ...B },
  ];
  const edges = cross ? [{from:"A",to:"S1"},{from:"S1",to:"R"},{from:"R",to:"S2"},{from:"S2",to:"B"}] : [{from:"A",to:"S1"},{from:"S1",to:"B"}];
  return { mode, nodes, edges, steps, assumptions: [
    "IPv4 Ethernet, subnet /24, VLAN sesuai setiap LAN, rute benar dan forwarding diizinkan.",
    "Cache ARP awal kosong; semua ARP berhasil. Bila cache valid, langkah ARP dapat dilewati.",
    "Tidak ada NAT, fragmentasi, tunnel, VLAN trunk atau firewall yang mengubah alur.",
    "Router mengurangi TTL sekali dalam contoh ini. ARP adalah frame tersendiri, bukan paket IPv4.",
    "Panah langkah ARP merupakan komunikasi logis; UI harus menelusuri edge switch yang benar, bukan menggambar link fisik baru.",
    ...(cross ? ["Router LAN 1: 192.168.10.1 / " + R_IN.mac, "Router LAN 2: 192.168.20.1 / " + R_OUT.mac] : []),
  ] };
}
