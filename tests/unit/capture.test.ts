import { describe, expect, it } from "vitest";
import { makeSearchSnippet, rankTextMatch } from "../../lib/learning/search";
import {
  escapeHtml,
  isSafeExternalUrl,
  isSafeMarkdownHref,
  isSafeMarkdownImageSrc,
  markdownToPlainText,
} from "../../lib/markdown/policy";
import {
  illustrationJsonCreate,
  noteCreate,
  notePatch,
  resourceCreate,
} from "../../lib/schemas/capture";
import { readBoundedMultipart } from "../../lib/server/http";
import { inspectRasterImage, sanitizeOriginalFilename } from "../../lib/server/image-inspect";
import { makeMinimalJpeg, makeMinimalPng, makeMinimalWebp } from "../support/images";

describe("keamanan URL dan Markdown (T07)", () => {
  it("hanya mengizinkan URL http/https tanpa kredensial", () => {
    expect(isSafeExternalUrl("https://www.rfc-editor.org/info/rfc826/")).toBe(true);
    expect(isSafeExternalUrl("http://example.com/docs?tab=1#top")).toBe(true);
    for (const bad of [
      "javascript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "file:///C:/Windows/win.ini",
      "ftp://example.com/file",
      "https://user:pass@example.com/private",
      "https://user@example.com/private",
      "https://example.com/\nheader-inject",
      "not-a-url",
      "https://example.com/" + "a".repeat(2_050),
    ]) {
      expect(isSafeExternalUrl(bad), bad).toBe(false);
    }
  });

  it("membatasi skema tautan dan gambar Markdown", () => {
    expect(isSafeMarkdownHref("https://manual.mikrotik.com/docs/introduction/")).toBe(true);
    expect(isSafeMarkdownHref("/learn/b57fe5a3-a57a-5096-b53b-1344cc243be8")).toBe(true);
    expect(isSafeMarkdownHref("#cara-kerja")).toBe(true);
    expect(isSafeMarkdownHref("//evil.example/phish")).toBe(false);
    expect(isSafeMarkdownHref("javascript:alert(1)")).toBe(false);
    expect(isSafeMarkdownHref("data:text/html,hi")).toBe(false);

    expect(isSafeMarkdownImageSrc("/api/images/b57fe5a3-a57a-5096-b53b-1344cc243be8")).toBe(true);
    expect(isSafeMarkdownImageSrc("https://evil.example/tracker.png")).toBe(false);
    expect(isSafeMarkdownImageSrc("data:image/png;base64,AAAA")).toBe(false);
    expect(isSafeMarkdownImageSrc("/api/images/../settings")).toBe(false);
  });

  it("membersihkan HTML mentah untuk teks biasa dan cuplikan", () => {
    const raw = "# Judul\n<script>alert(1)</script> Lihat [RFC 826](https://www.rfc-editor.org/info/rfc826/) untuk ARP.";
    const plain = markdownToPlainText(raw);
    expect(plain).not.toContain("<script>");
    expect(plain).toContain("RFC 826");
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });
});

describe("validasi skema Phase 1B", () => {
  it("memvalidasi kombinasi field ilustrasi sesuai tipe", () => {
    expect(illustrationJsonCreate.safeParse({
      kind: "BUILTIN", diagramKey: "vlan", title: "VLAN", alt: "Diagram VLAN",
    }).success).toBe(true);
    expect(illustrationJsonCreate.safeParse({
      kind: "LINK", externalUrl: "https://www.rfc-editor.org/info/rfc826/", title: "RFC", alt: "Tautan RFC",
    }).success).toBe(true);

    expect(illustrationJsonCreate.safeParse({
      kind: "BUILTIN", diagramKey: "tidak-ada", title: "Salah", alt: "Alt",
    }).success).toBe(false);
    expect(illustrationJsonCreate.safeParse({
      kind: "BUILTIN", diagramKey: "vlan", externalUrl: "https://example.com", title: "Campur", alt: "Alt",
    }).success).toBe(false);
    expect(illustrationJsonCreate.safeParse({
      kind: "LINK", externalUrl: "javascript:alert(1)", title: "XSS", alt: "Alt",
    }).success).toBe(false);
    expect(illustrationJsonCreate.safeParse({
      kind: "IMAGE", title: "Gambar", alt: "Alt",
    }).success).toBe(false);
  });

  it("memvalidasi catatan dan sumber belajar", () => {
    expect(noteCreate.safeParse({ title: "Ringkasan ARP", kind: "GENERAL", tagText: "ringkasan" }).success).toBe(true);
    expect(noteCreate.safeParse({ title: "Hasil lab", kind: "PRACTICE", bodyMarkdown: "a".repeat(100 * 1024 + 1) }).success).toBe(false);
    expect(notePatch.safeParse({ title: "Tanpa versi" }).success).toBe(false);
    expect(resourceCreate.safeParse({ title: "Tanpa URL atau sitasi", type: "BOOK" }).success).toBe(false);
    expect(resourceCreate.safeParse({ title: "Buku CCNA", type: "BOOK", citation: "Odom, W. (2024)" }).success).toBe(true);
    expect(resourceCreate.safeParse({ title: "Skrip", type: "OTHER", url: "javascript:alert(1)" }).success).toBe(false);
  });
});

describe("inspeksi biner gambar dan multipart (T08)", () => {
  const fiveMiB = 5 * 1024 * 1024;

  it("menerima PNG, JPEG, dan WebP asli dengan dimensi dan hash valid", () => {
    const png = inspectRasterImage(makeMinimalPng(64, 32), fiveMiB);
    expect(png).toMatchObject({ mime: "image/png", width: 64, height: 32 });
    expect(png.sha256).toHaveLength(64);

    const jpeg = inspectRasterImage(makeMinimalJpeg(120, 80), fiveMiB);
    expect(jpeg).toMatchObject({ mime: "image/jpeg", width: 120, height: 80 });

    const webp = inspectRasterImage(makeMinimalWebp(40, 20), fiveMiB);
    expect(webp).toMatchObject({ mime: "image/webp", width: 40, height: 20 });
  });

  it("menolak HTML, SVG, berkas kosong, terpotong, terlalu besar, dan dimensi berlebih", () => {
    const encode = (text: string) => new TextEncoder().encode(text);
    expect(() => inspectRasterImage(new Uint8Array(0), fiveMiB)).toThrow(/kosong/i);
    expect(() => inspectRasterImage(encode("<svg xmlns='http://www.w3.org/2000/svg' onload='alert(1)'/>"), fiveMiB))
      .toThrow(/Format gambar tidak didukung/);
    expect(() => inspectRasterImage(encode("<html><script>alert(1)</script></html>"), fiveMiB))
      .toThrow(/Format gambar tidak didukung/);
    expect(() => inspectRasterImage(makeMinimalPng(10, 10).subarray(0, 25), fiveMiB))
      .toThrow(/rusak atau terpotong/);
    expect(() => inspectRasterImage(makeMinimalJpeg(10, 10).subarray(0, 14), fiveMiB))
      .toThrow(/rusak atau terpotong/);
    expect(() => inspectRasterImage(makeMinimalWebp(10, 10).subarray(0, 18), fiveMiB))
      .toThrow(/rusak atau terpotong/);
    expect(() => inspectRasterImage(makeMinimalPng(4097, 100), fiveMiB))
      .toThrow(/Dimensi gambar melebihi batas/);
    expect(() => inspectRasterImage(makeMinimalPng(10, 10, 200), 100))
      .toThrow(/melebihi batas maksimal/);
  });

  it("membersihkan nama berkas dari pemisah path", () => {
    expect(sanitizeOriginalFilename("../../etc/passwd.png", "image/png")).toBe("passwd.png");
    expect(sanitizeOriginalFilename("C:\\Users\\test\\topologi.webp", "image/webp")).toBe("topologi.webp");
    expect(sanitizeOriginalFilename("   ", "image/jpeg")).toBe("gambar.jpg");
  });

  it("membatasi ukuran stream multipart sebelum parsing", async () => {
    const form = new FormData();
    form.set("title", "Uji multipart");
    const serialized = new Response(form);
    const contentType = serialized.headers.get("content-type")!;
    const rawBytes = new Uint8Array(await serialized.arrayBuffer());

    const okReq = new Request("http://127.0.0.1:3000/api/topics/x/illustrations", {
      method: "POST",
      headers: { "content-type": contentType },
      body: rawBytes,
    });
    const parsed = await readBoundedMultipart(okReq, rawBytes.byteLength);
    expect(parsed.get("title")).toBe("Uji multipart");

    const overStreamReq = new Request("http://127.0.0.1:3000/api/topics/x/illustrations", {
      method: "POST",
      headers: { "content-type": contentType },
      body: rawBytes,
    });
    await expect(readBoundedMultipart(overStreamReq, 20)).rejects.toMatchObject({ status: 413 });

    const overDeclaredReq = new Request("http://127.0.0.1:3000/api/topics/x/illustrations", {
      method: "POST",
      headers: { "content-type": contentType, "content-length": String(rawBytes.byteLength + 100) },
      body: rawBytes,
    });
    await expect(readBoundedMultipart(overDeclaredReq, rawBytes.byteLength)).rejects.toMatchObject({ status: 413 });

    const wrongType = new Request("http://127.0.0.1:3000/api/topics/x/illustrations", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "hello",
    });
    await expect(readBoundedMultipart(wrongType)).rejects.toMatchObject({ status: 415 });
  });
});

describe("peringkat pencarian literal (T06)", () => {
  it("mengurutkan exact > prefix > contains > body dan aman untuk wildcard", () => {
    expect(rankTextMatch("arp", "ARP", [])?.tier).toBe(0);
    expect(rankTextMatch("arp", "ARP lokal", [])?.tier).toBe(1);
    expect(rankTextMatch("arp", "Konsep ARP pada LAN", [])?.tier).toBe(2);
    expect(rankTextMatch("arp", "Perangkat jaringan", ["Menggunakan protokol ARP"])?.tier).toBe(3);
    expect(rankTextMatch("%", "ARP lokal", ["tanpa persen"])).toBeNull();
    expect(rankTextMatch("'; DROP TABLE Topic; --", "ARP lokal", ["aman"])).toBeNull();
    expect(makeSearchSnippet("## Konsep\nProtokol ARP memetakan IPv4 ke alamat MAC.", "ARP")).toContain("ARP");
  });
});
