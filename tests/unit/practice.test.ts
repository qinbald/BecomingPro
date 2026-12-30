import { describe, expect, it } from "vitest";
import { parseSelfChecksSafe } from "../../lib/learning/self-checks";
import {
  buildPacketJourneyNoteDraft,
  buildSubnetCalculatorNoteDraft,
  findPhysicalPath,
  formatIPv4Binary,
  getIPv4BinaryBreakdown,
  getIPv4ContextInfo,
  getPracticeLinksForTopic,
  parseNonNegativeIntegerInput,
  parsePrefixInput,
  stepJourneyIndex,
} from "../../lib/practice/helpers";
import {
  calculateIPv4,
  checkIPv4Exercise,
  createIPv4Exercise,
  createPacketJourney,
  formatIPv4,
  parseIPv4,
} from "../../lib/practice/netpath-practice-logic";

describe("IPv4 Subnet Lab — kalkulasi dan batas (T10)", () => {
  it("menghitung /26 secara tepat: network, mask, broadcast, rentang host", () => {
    const r = calculateIPv4("192.168.1.130", 26);
    expect(r.network).toBe("192.168.1.128");
    expect(r.mask).toBe("255.255.255.192");
    expect(r.broadcast).toBe("192.168.1.191");
    expect(r.lastAddress).toBe("192.168.1.191");
    expect(r.firstUsable).toBe("192.168.1.129");
    expect(r.lastUsable).toBe("192.168.1.190");
    expect(r.totalAddresses).toBe(64);
    expect(r.usableAddresses).toBe(62);
    expect(r.context).toBe("CONVENTIONAL");
  });

  it("menangani prefix /0, /24, /27, /30, /31 (RFC 3021), dan /32 (host route)", () => {
    const p0Max = calculateIPv4("255.255.255.255", 0);
    expect(p0Max.totalAddresses).toBe(4_294_967_296);
    expect(p0Max.usableAddresses).toBe(4_294_967_294);
    expect(p0Max.network).toBe("0.0.0.0");
    expect(p0Max.broadcast).toBe("255.255.255.255");
    expect(getIPv4ContextInfo(p0Max).extraNote).toContain("aljabar");

    expect(calculateIPv4("0.0.0.0", 0).mask).toBe("0.0.0.0");
    expect(calculateIPv4("192.168.1.1", 24).usableAddresses).toBe(254);
    expect(calculateIPv4("10.12.4.77", 27).broadcast).toBe("10.12.4.95");
    expect(calculateIPv4("192.168.1.1", 30).usableAddresses).toBe(2);

    const p31 = calculateIPv4("192.168.1.3", 31);
    expect(p31.network).toBe("192.168.1.2");
    expect(p31.lastAddress).toBe("192.168.1.3");
    expect(p31.firstUsable).toBe("192.168.1.2");
    expect(p31.lastUsable).toBe("192.168.1.3");
    expect(p31.broadcast).toBeNull();
    expect(p31.usableAddresses).toBe(2);
    expect(p31.context).toBe("POINT_TO_POINT");
    expect(p31.explanation).toContain("RFC 3021");

    const p32 = calculateIPv4("192.168.1.3", 32);
    expect(p32.network).toBe("192.168.1.3");
    expect(p32.firstUsable).toBe("192.168.1.3");
    expect(p32.lastUsable).toBe("192.168.1.3");
    expect(p32.usableAddresses).toBe(1);
    expect(p32.broadcast).toBeNull();
    expect(p32.context).toBe("HOST_ROUTE");
  });

  it("menangani batas subnet dan bilangan unsigned 32-bit tanpa galat tanda", () => {
    // Boundary around 2^31 (signed int32 overflow edge)
    expect(parseIPv4("127.255.255.255")).toBe(2_147_483_647);
    expect(parseIPv4("128.0.0.0")).toBe(2_147_483_648);
    expect(parseIPv4("255.255.255.255")).toBe(4_294_967_295);
    expect(formatIPv4(0)).toBe("0.0.0.0");
    expect(formatIPv4(2_147_483_648)).toBe("128.0.0.0");
    expect(formatIPv4(4_294_967_295)).toBe("255.255.255.255");
    expect(() => formatIPv4(-1)).toThrow(RangeError);
    expect(() => formatIPv4(2 ** 32)).toThrow(RangeError);

    // Exact network and broadcast addresses inside /26
    expect(calculateIPv4("192.168.1.128", 26).network).toBe("192.168.1.128");
    expect(calculateIPv4("192.168.1.191", 26).network).toBe("192.168.1.128");
    expect(calculateIPv4("192.168.1.192", 26).network).toBe("192.168.1.192");

    // High unsigned range /1
    const highHalf = calculateIPv4("128.0.0.1", 1);
    expect(highHalf.network).toBe("128.0.0.0");
    expect(highHalf.broadcast).toBe("255.255.255.255");
    expect(highHalf.mask).toBe("128.0.0.0");
  });

  it("menolak alamat IPv4 dan prefix tidak valid", () => {
    for (const ip of [
      "",
      "   ",
      "256.1.1.1",
      "1.2.3",
      "1.2.3.4.5",
      "1.2.3.-1",
      "01.2.3.4",
      "1.2.3.4e1",
      "1..3.4",
      "192.168.1.1.5",
      "abc.def.ghi.jkl",
      "192.168.1.10/24",
    ]) {
      expect(() => parseIPv4(ip), ip).toThrow(RangeError);
    }

    for (const prefix of [-1, 33, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => calculateIPv4("10.0.0.1", prefix), String(prefix)).toThrow(RangeError);
    }

    for (const rawPrefix of ["", " ", "-1", "33", "24.5", "24a", "024", "abc"]) {
      expect(() => parsePrefixInput(rawPrefix), rawPrefix).toThrow(RangeError);
    }
    expect(parsePrefixInput("0")).toBe(0);
    expect(parsePrefixInput("32")).toBe(32);
    expect(parseNonNegativeIntegerInput("62")).toBe(62);
    expect(parseNonNegativeIntegerInput("62.5")).toBeNull();
    expect(parseNonNegativeIntegerInput("-1")).toBeNull();
    expect(parseNonNegativeIntegerInput("")).toBeNull();
  });

  it("menghasilkan representasi biner akurat dan draf catatan latihan", () => {
    const r = calculateIPv4("192.168.1.130", 26);
    expect(formatIPv4Binary("192.168.1.130")).toBe("11000000.10101000.00000001.10000010");
    const bin = getIPv4BinaryBreakdown(r);
    expect(bin.maskBinary).toBe("11111111.11111111.11111111.11000000");
    expect(bin.networkBinary).toBe("11000000.10101000.00000001.10000000");
    expect(bin.prefixBits).toBe(26);
    expect(bin.hostBits).toBe(6);

    const draft = buildSubnetCalculatorNoteDraft(r);
    expect(draft.title).toContain("192.168.1.130/26");
    expect(draft.bodyMarkdown).toContain("11000000.10101000.00000001.10000010");
  });

  it("menghasilkan soal deterministik dan memeriksa jawaban benar maupun salah", () => {
    const ex = createIPv4Exercise(() => 0.5);
    expect(ex.prefix).toBe(27);
    const exp = calculateIPv4(ex.ip, ex.prefix);
    const answer = {
      mask: exp.mask,
      network: exp.network,
      broadcast: exp.broadcast!,
      firstUsable: exp.firstUsable,
      lastUsable: exp.lastUsable,
      usableAddresses: exp.usableAddresses,
    };

    const ok = checkIPv4Exercise(ex, answer);
    expect(ok.correct).toBe(true);
    expect(ok.steps.length).toBeGreaterThanOrEqual(4);

    const wrong = checkIPv4Exercise(ex, { ...answer, usableAddresses: 0, broadcast: "999.0.0.1" });
    expect(wrong.correct).toBe(false);
    expect(wrong.fields.usableAddresses).toBe(false);
    expect(wrong.fields.broadcast).toBe(false);
    expect(wrong.fields.network).toBe(true);

    expect(() => checkIPv4Exercise({ ...ex, prefix: 31 }, answer)).toThrow(RangeError);
  });
});

describe("Packet Journey — satu subnet, antar-subnet, dan navigasi (T10)", () => {
  it("satu subnet: ARP ke host B, TTL tetap 64, tanpa router, ARP terpisah dari IPv4", () => {
    const j = createPacketJourney("SAME_SUBNET");
    expect(j.nodes.some((n) => n.role === "ROUTER")).toBe(false);
    expect(j.steps.find((s) => s.id === "arp-request")?.arp?.targetIp).toBe("192.168.10.20");
    expect(j.steps.at(-1)?.packet?.ttl).toBe(64);
    expect(j.steps.filter((s) => s.arp !== null).every((s) => s.packet === null)).toBe(true);
  });

  it("antar-subnet: ARP gateway lalu LAN tujuan, MAC berubah di router, TTL turun 64→63, IP tetap", () => {
    const j = createPacketJourney("CROSS_SUBNET");
    const before = j.steps.find((s) => s.id === "send-frame")!;
    const after = j.steps.find((s) => s.id === "new-frame")!;
    expect(j.steps.find((s) => s.id === "arp-request")?.arp?.targetIp).toBe("192.168.10.1");
    expect(j.steps.find((s) => s.id === "router-arp-request")?.arp?.targetIp).toBe("192.168.20.20");
    expect(before.packet!.sourceIp).toBe(after.packet!.sourceIp);
    expect(before.packet!.destinationIp).toBe(after.packet!.destinationIp);
    expect(before.packet!.ttl).toBe(64);
    expect(after.packet!.ttl).toBe(63);
    expect(before.frame!.sourceMac).not.toBe(after.frame!.sourceMac);
    expect(before.frame!.destinationMac).not.toBe(after.frame!.destinationMac);
    expect(j.steps.filter((s) => s.arp !== null).every((s) => s.packet === null)).toBe(true);

    // Logical ARP reply R -> A traverses physical switch path R -> S1 -> A
    expect(findPhysicalPath(j.edges, "R", "A")).toEqual(["R", "S1", "A"]);
    expect(findPhysicalPath(j.edges, "B", "R")).toEqual(["B", "S2", "R"]);
  });

  it("referensi node valid, instansi baru deterministik, dan navigasi langkah aman", () => {
    for (const mode of ["SAME_SUBNET", "CROSS_SUBNET"] as const) {
      const j = createPacketJourney(mode);
      const ids = new Set(j.nodes.map((n) => n.id));
      expect(j.edges.every((e) => ids.has(e.from) && ids.has(e.to))).toBe(true);
      expect(j.steps.every((s) => ids.has(s.from) && ids.has(s.to))).toBe(true);
      expect(createPacketJourney(mode)).toEqual(j);

      expect(stepJourneyIndex(0, j.steps.length, "prev")).toBe(0);
      expect(stepJourneyIndex(0, j.steps.length, "next")).toBe(1);
      expect(stepJourneyIndex(j.steps.length - 1, j.steps.length, "next")).toBe(j.steps.length - 1);
      expect(stepJourneyIndex(3, j.steps.length, "reset")).toBe(0);

      const draft = buildPacketJourneyNoteDraft(j, 1);
      expect(draft.bodyMarkdown).toContain("ARP");
    }
  });
});

describe("Self-Check dan pemetaan tautan latihan topik", () => {
  it("mem-parse selfChecksJson valid dan tidak crash pada JSON rusak", () => {
    const ok = parseSelfChecksSafe('[{"question":"Apa fungsi ARP?","answer":"Memetakan IPv4 ke MAC lokal."}]');
    expect(ok).toEqual({
      invalid: false,
      items: [{ question: "Apa fungsi ARP?", answer: "Memetakan IPv4 ke MAC lokal." }],
    });

    expect(parseSelfChecksSafe("[]")).toEqual({ invalid: false, items: [] });

    for (const corrupt of [
      "{",
      "{}",
      "null",
      '[{"question":"Tanpa jawaban"}]',
      '[{"question":"","answer":"Kosong"}]',
      '[{"question":"Q","answer":"A","extra":1}]',
    ]) {
      expect(parseSelfChecksSafe(corrupt), corrupt).toEqual({ invalid: true, items: [] });
    }
  });

  it("memetakan topik relevan ke alat latihan yang tepat", () => {
    const subnetLinks = getPracticeLinksForTopic("11111111-1111-4111-8111-111111111111", "subnetting-ipv4");
    expect(subnetLinks.some((l) => l.tool === "subnet" && l.href.includes("tool=subnet"))).toBe(true);

    const arpLinks = getPracticeLinksForTopic("22222222-2222-4222-8222-222222222222", "mac-ip-arp-gateway");
    expect(arpLinks.some((l) => l.tool === "packet" && l.href.includes("tool=packet"))).toBe(true);

    const encapLinks = getPracticeLinksForTopic("33333333-3333-4333-8333-333333333333", "enkapsulasi-dan-perjalanan-paket");
    expect(encapLinks.some((l) => l.tool === "packet")).toBe(true);
  });
});
