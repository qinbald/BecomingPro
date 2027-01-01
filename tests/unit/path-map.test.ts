import { describe, expect, it } from "vitest";
import { buildLearningPathData, type PathModuleInput } from "../../lib/learning/path-map";

const SAMPLE_MODULES: PathModuleInput[] = [
  {
    id: "m1",
    slug: "dasar",
    title: "Dasar jaringan",
    summary: "Fondasi awal",
    topics: [
      {
        id: "t1",
        moduleId: "m1",
        slug: "perangkat-dan-topologi",
        title: "Perangkat dan topologi",
        summary: "Mengenal perangkat",
        contentState: "READY",
        status: "UNDERSTOOD",
        prerequisiteText: "Tidak ada.",
        outcomesDone: 3,
        outcomesTotal: 3,
      },
      {
        id: "t2",
        moduleId: "m1",
        slug: "lan-wan",
        title: "LAN dan WAN",
        summary: "Cakupan",
        contentState: "OUTLINE",
        status: "NOT_STARTED",
        prerequisiteText: null,
      },
    ],
  },
  {
    id: "m2",
    slug: "osi",
    title: "Model OSI",
    summary: "Lapisan jaringan",
    topics: [
      {
        id: "t3",
        moduleId: "m2",
        slug: "model-osi-tcp-ip",
        title: "Model OSI dan TCP/IP",
        summary: "7 lapis dan 4 lapis",
        contentState: "READY",
        status: "IN_PROGRESS",
        prerequisiteText: "Perangkat dan topologi.",
        outcomesDone: 1,
        outcomesTotal: 3,
      },
      {
        id: "t4",
        moduleId: "m2",
        slug: "ipv4-dan-cidr",
        title: "IPv4 dan CIDR",
        summary: "Prefix CIDR",
        contentState: "READY",
        status: "NOT_STARTED",
        prerequisiteText: "Model OSI.",
        outcomesDone: 0,
        outcomesTotal: 3,
      },
    ],
  },
];

describe("buildLearningPathData — Peta Alur Belajar Interaktif", () => {
  it("menandai titik mulai, posisi saat ini, target berikutnya, dan prasyarat belum dikuasai", () => {
    const data = buildLearningPathData(SAMPLE_MODULES, ["t1", "t3", "t4"], "t3");

    expect(data.startTopic).toEqual({ id: "t1", title: "Perangkat dan topologi", moduleTitle: "Dasar jaringan" });
    expect(data.currentTopicId).toBe("t3");
    expect(data.currentStatus).toBe("IN_PROGRESS");
    expect(data.nextTopic).toEqual({ id: "t4", title: "IPv4 dan CIDR", moduleTitle: "Model OSI" });

    expect(data.foundationSteps).toHaveLength(3);
    expect(data.foundationSteps[0]).toMatchObject({ id: "t1", isStart: true, isCurrent: false, isNext: false });
    expect(data.foundationSteps[1]).toMatchObject({ id: "t3", isStart: false, isCurrent: true, isNext: false });
    expect(data.foundationSteps[2]).toMatchObject({ id: "t4", isStart: false, isCurrent: false, isNext: true });
    // Step 3 (t4) has t3 (not understood) as prior unmastered, while t1 is already understood
    expect(data.foundationSteps[2].priorUnmastered).toEqual([{ id: "t3", title: "Model OSI dan TCP/IP" }]);
  });

  it("menghitung status modul dan progres aktual secara tepat", () => {
    const data = buildLearningPathData(SAMPLE_MODULES, ["t1", "t3", "t4"], "t3");

    expect(data.moduleNodes).toHaveLength(2);
    expect(data.moduleNodes[0]).toMatchObject({
      id: "m1",
      isStart: true,
      isCurrent: false,
      understoodTopics: 1,
      totalTopics: 2,
      progressPercent: 50,
      state: "IN_PROGRESS",
    });
    expect(data.moduleNodes[1]).toMatchObject({
      id: "m2",
      isCurrent: true,
      understoodTopics: 0,
      inProgressTopics: 1,
      readyTopics: 2,
      progressPercent: 0,
      state: "IN_PROGRESS",
    });
  });

  it("menangani daftar modul kosong tanpa error", () => {
    const data = buildLearningPathData([], [], null);
    expect(data.currentTopicId).toBeNull();
    expect(data.startTopic).toBeNull();
    expect(data.nextTopic).toBeNull();
    expect(data.foundationSteps).toEqual([]);
    expect(data.moduleNodes).toEqual([]);
  });
});
