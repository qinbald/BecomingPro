export const FOUNDATION_SEED_VERSION = 1;

export const foundationModule = {
  id: "83010c15-890c-4f40-aebc-32f5e89e9cee",
  slug: "foundations",
  title: "Dasar jaringan",
  summary: "Perangkat, topologi, dan cara jaringan lokal mengirim data.",
  sortOrder: 100,
};

export const foundationTopic = {
  id: "4d707cb8-ce44-4d68-8a59-c3c804ef5141",
  moduleId: foundationModule.id,
  slug: "perangkat-dan-topologi",
  title: "Perangkat dan topologi jaringan",
  summary: "Kenali peran end device, switch, router, dan access point pada jaringan kecil.",
  sortOrder: 100,
};

export const foundationOutcome = {
  id: "d0c06721-5d34-49f7-b96c-b385d0548967",
  topicId: foundationTopic.id,
  text: "Saya dapat membedakan peran switch dan router pada jaringan kantor kecil.",
  sortOrder: 100,
};
