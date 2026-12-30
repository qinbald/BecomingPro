import { expect, it } from "vitest";
import {
  calculateIPv4,
  checkIPv4Exercise,
  createIPv4Exercise,
  createPacketJourney,
} from "../../lib/practice/netpath-practice-logic";
import { openDatabase } from "../../lib/server/db";
import { readTopic, withLearningWrite } from "../../lib/server/learning";
import { addNote } from "../../lib/server/notes";
import { createTestDatabase } from "../support/database";

it("tidak crash saat membaca topik dengan selfChecksJson rusak dan latihan tidak mengubah data pengguna", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const db = await openDatabase(fixture.path);
    try {
      const meta = await db.appMeta.findUniqueOrThrow({ where: { id: "local" } });
      const subnetTopic = await db.topic.findFirstOrThrow({ where: { slug: "subnetting-ipv4" } });
      const outcomesBefore = await db.outcome.findMany({ where: { topicId: subnetTopic.id } });
      const noteCountBefore = await db.note.count();

      // Running practice logic must have zero side effects on database state
      const calc = calculateIPv4("192.168.1.130", 26);
      const ex = createIPv4Exercise(() => 0.25);
      const checked = checkIPv4Exercise(ex, {
        mask: calculateIPv4(ex.ip, ex.prefix).mask,
        network: calculateIPv4(ex.ip, ex.prefix).network,
        broadcast: calculateIPv4(ex.ip, ex.prefix).broadcast!,
        firstUsable: calculateIPv4(ex.ip, ex.prefix).firstUsable,
        lastUsable: calculateIPv4(ex.ip, ex.prefix).lastUsable,
        usableAddresses: calculateIPv4(ex.ip, ex.prefix).usableAddresses,
      });
      const journey = createPacketJourney("CROSS_SUBNET");
      expect(calc.usableAddresses).toBe(62);
      expect(checked.correct).toBe(true);
      expect(journey.steps.length).toBeGreaterThan(5);

      const topicAfterPractice = await db.topic.findUniqueOrThrow({ where: { id: subnetTopic.id } });
      expect(topicAfterPractice).toEqual(subnetTopic);
      expect(await db.outcome.findMany({ where: { topicId: subnetTopic.id } })).toEqual(outcomesBefore);
      expect(await db.note.count()).toBe(noteCountBefore);

      // Explicitly saving a PRACTICE note preserves topic status/version/outcomes
      const savedNote = await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addNote(tx, {
          title: "Hasil latihan subnetting",
          bodyMarkdown: "192.168.1.130/26 memiliki 62 host usable.",
          kind: "PRACTICE",
          topicId: subnetTopic.id,
        }),
      );
      expect(savedNote.kind).toBe("PRACTICE");
      const topicAfterNote = await db.topic.findUniqueOrThrow({ where: { id: subnetTopic.id } });
      expect(topicAfterNote.status).toBe("NOT_STARTED");
      expect(topicAfterNote.version).toBe(subnetTopic.version);
      expect(await db.outcome.findMany({ where: { topicId: subnetTopic.id } })).toEqual(outcomesBefore);

      // Inject structurally invalid selfChecksJson (still valid JSON array to satisfy SQLite CHECK)
      await db.topic.update({
        where: { id: subnetTopic.id },
        data: { selfChecksJson: '[{"question":"Pertanyaan tanpa jawaban"}]' },
      });
      const resilient = await readTopic(db, subnetTopic.id);
      expect(resilient.selfChecks).toEqual([]);
      expect(resilient.selfChecksInvalid).toBe(true);
      expect(resilient.bodyMarkdown).toBe(subnetTopic.bodyMarkdown);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);
