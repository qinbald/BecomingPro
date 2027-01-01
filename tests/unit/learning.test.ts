import { describe, expect, it } from "vitest";
import { conceptMaps, getConceptMap } from "../../lib/learning/concept-maps";
import { getPracticeReminder } from "../../lib/learning/practice-reminders";
import { getContinue, getProgress } from "../../lib/learning/progress";
import { validateSeedPackage } from "../../lib/server/seed-data";
import { illustrationSpecs, modules, outcomes, sourceCatalog, topics } from "../../prisma/seed/netpath-curriculum-id";

describe("kurikulum", () => {
  it("menyediakan pengingat alat per topik tanpa mencocokkan slug pribadi", () => {
    for (const { id, slug } of topics) {
      const reminder = getPracticeReminder(id, slug);
      expect(reminder?.optionalTool.trim(), slug).toBeTruthy();
      expect(reminder?.advice.trim(), slug).toBeTruthy();
      expect(getPracticeReminder("personal", slug)).toBeUndefined();
    }
  });
  it("menyediakan satu visual awal untuk tiap topik bawaan, tanpa menempel pada topik pribadi", () => {
    for (const { id, slug } of topics) {
      const map = getConceptMap(id, slug);
      expect(Boolean(map), slug).toBe(!illustrationSpecs.some(item => item.topicId === id));
      expect(getConceptMap("personal", slug)).toBeNull();
      if (map && map !== "binary") {
        expect(new Set(map.nodes.map(([label]) => label)).size).toBe(3);
        expect(map.nodes.every(([label, detail]) => label.trim() && detail.trim())).toBe(true);
      }
    }
    expect(Object.keys(conceptMaps)).toHaveLength(79);
  });
  it("memvalidasi nilai paket tanpa mengubah isi", () => {
    const data = validateSeedPackage();
    expect(data.modules).toEqual(modules);
    expect(data.topics).toEqual(topics);
    expect(data.outcomes).toEqual(outcomes);
    expect(data.illustrations).toHaveLength(illustrationSpecs.length);
    expect(data.resources).toHaveLength(sourceCatalog.length);
    expect(data.topics.filter(({ contentState }) => contentState === "READY")).toHaveLength(10);
  });

  it.each([
    { topics: [...topics, topics[0]] },
    { modules: modules.slice(1) },
    { outcomes: [{ ...outcomes[0], topicId: modules[0].id }] },
    { topics: [{ ...topics[0], contentState: "INVALID" }] },
    { topics: [{ ...topics[0], bodyMarkdown: "  " }] },
    { topics: [{ ...topics[0], bodyMarkdown: "Konsep saja" }] },
    { topics: [{ ...topics[0], selfChecksJson: "{" }] },
    { topics: [{ ...topics[0], selfChecksJson: '[{"question":"Pertanyaan?"}]' }] },
    { illustrationSpecs: [{ ...illustrationSpecs[0], diagramKey: "evil-key" }] },
    { illustrationSpecs: [{ ...illustrationSpecs[0], topicSlug: "slug-salah" }] },
    { sourceCatalog: [{ ...sourceCatalog[0], url: "javascript:alert(1)" }] },
  ])("menolak paket rusak", (override) => {
    expect(() => validateSeedPackage({ modules, topics, outcomes, illustrationSpecs, sourceCatalog, ...override })).toThrow();
  });
});

describe("alur belajar", () => {
  const rows = ["UNDERSTOOD", "REVIEW", "NOT_STARTED", "UNDERSTOOD", "IN_PROGRESS"]
    .map((status, index) => ({ id: String(index), status }));

  it("menghitung 2 dari 5 topik dan mengembalikan null ketika kosong", () => {
    expect(getProgress(rows)).toEqual({ understoodCount: 2, activeCount: 5, reviewCount: 1, progressPercent: 40 });
    expect(getProgress([]).progressPercent).toBeNull();
  });

  it("memilih topik terakhir, urutan status, atau kunjungan ulang", () => {
    expect(getContinue(rows, "1")).toEqual({ topicId: "1", reason: "LAST_OPENED" });
    expect(getContinue(rows, "0")).toEqual({ topicId: "4", reason: "IN_PROGRESS" });
    expect(getContinue(rows.slice(0, 4), "archived")).toEqual({ topicId: "2", reason: "NOT_STARTED" });
    expect(getContinue(rows.slice(0, 2))).toEqual({ topicId: "1", reason: "REVIEW" });
    expect(getContinue(rows.slice(0, 1))).toEqual({ topicId: "0", reason: "REVISIT" });
    expect(getContinue([])).toBeNull();
  });
});
