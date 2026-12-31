import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { markdownToPlainText } from "../../lib/markdown/policy";
import { SafeMarkdown } from "../../lib/markdown/render";
import { topics as seededTopics } from "../../prisma/seed/netpath-curriculum-id";

function renderMd(content: string): string {
  return renderToStaticMarkup(createElement(SafeMarkdown, { content }));
}

describe("SafeMarkdown — blok kode tilde/backtick dan keterbacaan tulisan", () => {
  it("merender blok kode tilde (~~~text ... ~~~) sebagai <pre><code> dengan baris terjaga", () => {
    const md = [
      "## Ilustrasi",
      "~~~text",
      "PC A ─┐",
      "      ├── Switch LAN ── Router ── Jaringan lain",
      "PC B ─┘",
      "      └── Access point ))) Client Wi-Fi",
      "~~~",
      "Dalam contoh ini PC A dan PC B berada di satu LAN.",
    ].join("\n");

    const html = renderMd(md);
    expect(html).not.toContain("~~~");
    expect(html).toContain("<pre");
    expect(html).toContain("md-pre-diagram");
    expect(html).toContain("Diagram Teks");
    expect(html).toContain("PC A ─┐\n      ├── Switch LAN ── Router ── Jaringan lain");
    expect(html).toContain("<p class=\"md-p\">Dalam contoh ini PC A dan PC B berada di satu LAN.</p>");
  });

  it("merender blok kode backtick (```) dan penutup panjang minimal sama", () => {
    const md = [
      "````bash",
      "```",
      "ip neigh show",
      "```",
      "````",
    ].join("\n");

    const html = renderMd(md);
    expect(html).toContain("data-lang=\"bash\"");
    expect(html).toContain("ip neigh show");
    expect(html).toContain("```");
  });

  it("membersihkan pembuka dan penutup tilde maupun backtick di markdownToPlainText", () => {
    const md = "## Ilustrasi\n~~~text\nPC A -> Switch -> Router\n~~~\nPenjelasan.";
    const plain = markdownToPlainText(md);
    expect(plain).not.toContain("~~~");
    expect(plain).not.toMatch(/\btext\b/i);
    expect(plain).toContain("PC A -> Switch -> Router");
    expect(plain).toContain("Penjelasan.");
  });

  it("merender seluruh 10 materi READY bawaan tanpa token ~~~ mentah dan memiliki blok <pre>", () => {
    const readyTopics = seededTopics.filter((t) => t.contentState === "READY");
    expect(readyTopics.length).toBe(10);
    for (const topic of readyTopics) {
      const html = renderMd(topic.bodyMarkdown);
      expect(html, `Token ~~~ mentah pada ${topic.slug}`).not.toContain("~~~");
      expect(html, `Blok <pre> hilang pada ${topic.slug}`).toContain("<pre");
    }
  });

  it("merender seluruh 11 materi Batch 01 tanpa token ~~~ mentah", () => {
    const batchPath = path.join(process.cwd(), "content/updates/netpath-fundamentals-batch-01.json");
    const batch = JSON.parse(fs.readFileSync(batchPath, "utf8")) as {
      updates: Array<{ topicSlug: string; replacement: { bodyMarkdown: string } }>;
    };
    expect(batch.updates.length).toBe(11);
    for (const item of batch.updates) {
      const html = renderMd(item.replacement.bodyMarkdown);
      expect(html, `Token ~~~ mentah pada Batch 01 ${item.topicSlug}`).not.toContain("~~~");
      expect(html, `Blok <pre> hilang pada Batch 01 ${item.topicSlug}`).toContain("<pre");
    }
  });

  it("menangani perataan tabel, pipa di dalam kode inline, dan paragraf sebelum tabel", () => {
    const md = [
      "Ringkasan tabel:",
      "| Prefix | Total | Perintah |",
      "|--|---:|:--:|",
      "| `/26` | 64 | `Get-NetAdapter | Format-Table` |",
    ].join("\n");

    const html = renderMd(md);
    expect(html).toContain("<p class=\"md-p\">Ringkasan tabel:</p>");
    expect(html).toContain("<table class=\"md-table\">");
    expect(html).toContain("md-align-right");
    expect(html).toContain("md-align-center");
    expect(html).toContain("<code class=\"md-inline-code\">Get-NetAdapter | Format-Table</code>");
  });

  it("menangani formatting inline bersarang, rumus perkalian *, URL berkurung, list bersarang, HR, dan XSS", () => {
    const md = [
      "Teks **`kode tebal`** dan [`RFC 826`](https://en.wikipedia.org/wiki/Address_Resolution_Protocol_(ARP)) serta 2 * 3 * 4 = 24 dan ~~coret~~.",
      "",
      "---",
      "",
      "- Induk",
      "  - Anak satu",
      "  - Anak dua",
      "",
      "<script>alert(1)</script> dan ![tracker](https://evil.example/a.png)",
    ].join("\n");

    const html = renderMd(md);
    expect(html).toContain("<strong><code class=\"md-inline-code\">kode tebal</code></strong>");
    expect(html).toContain("<a href=\"https://en.wikipedia.org/wiki/Address_Resolution_Protocol_(ARP)\"");
    expect(html).toContain("<code class=\"md-inline-code\">RFC 826</code></a>");
    expect(html).toContain("2 * 3 * 4 = 24");
    expect(html).not.toContain("<em> 3 </em>");
    expect(html).toContain("<del>coret</del>");
    expect(html).toContain("<hr class=\"md-hr\"/>");
    expect(html).toContain("<ul class=\"md-list\"><li>Induk<ul class=\"md-list\">");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("Gambar jarak jauh diblokir");
  });
});
