import type { LearningStatus } from "../learning/progress";

export const STATUS_LABELS: Record<LearningStatus, string> = {
  NOT_STARTED: "Belum mulai",
  IN_PROGRESS: "Sedang dipelajari",
  UNDERSTOOD: "Dikuasai",
  REVIEW: "Perlu diulang",
};

export const STATUS_OPTIONS: { value: LearningStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "Belum mulai" },
  { value: "IN_PROGRESS", label: "Sedang dipelajari" },
  { value: "UNDERSTOOD", label: "Dikuasai" },
  { value: "REVIEW", label: "Perlu diulang" },
];

export function statusBadgeClass(status: string): string {
  if (status === "UNDERSTOOD") return "badge-ok";
  if (status === "REVIEW") return "badge-amber";
  if (status === "IN_PROGRESS") return "badge-info";
  return "badge-muted";
}

export const RESOURCE_TYPE_LABELS: Record<string, string> = {
  DOC: "Dokumentasi",
  RFC: "RFC",
  VIDEO: "Video",
  ARTICLE: "Artikel",
  BOOK: "Buku",
  TOOL: "Alat",
  OTHER: "Lainnya",
};

export const CONTINUE_REASON_TEXT: Record<string, string> = {
  LAST_OPENED: "Topik terakhir yang Anda buka dan belum dikuasai.",
  IN_PROGRESS: "Melanjutkan topik pertama yang sedang dipelajari.",
  NOT_STARTED: "Topik berikutnya pada roadmap yang belum dimulai.",
  REVIEW: "Topik yang ditandai untuk diulang kembali.",
  REVISIT: "Seluruh topik aktif telah ditandai dikuasai — pilih materi untuk ditinjau ulang.",
};

export function formatIndonesianDate(isoOrDate: string | Date, timezone = "Asia/Jakarta"): string {
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }
}
