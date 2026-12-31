const CONTROL_CHAR_RE = /[\u0000-\u001F\u007F]/;
const INTERNAL_IMAGE_PATH_RE = /^\/api\/images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_LOCAL_PATH_RE = /^\/(?!\/)[^\s\\<>"]*$/;
const SAFE_FRAGMENT_RE = /^#[a-zA-Z0-9._-]+$/;

export const MAX_URL_LENGTH = 2_048;

export function normalizeSafeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH || CONTROL_CHAR_RE.test(trimmed)) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  if (parsed.username !== "" || parsed.password !== "") return null;
  if (!parsed.hostname) return null;
  return parsed.toString();
}

export function isSafeExternalUrl(raw: string): boolean {
  return normalizeSafeExternalUrl(raw) !== null;
}

export function isSafeMarkdownHref(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH || CONTROL_CHAR_RE.test(trimmed)) return false;
  if (SAFE_FRAGMENT_RE.test(trimmed)) return true;
  if (SAFE_LOCAL_PATH_RE.test(trimmed)) return true;
  return isSafeExternalUrl(trimmed);
}

export function isSafeMarkdownImageSrc(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || CONTROL_CHAR_RE.test(trimmed)) return false;
  return INTERNAL_IMAGE_PATH_RE.test(trimmed);
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function stripFencedCodeDelimiters(markdown: string): string {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const out: string[] = [];
  let activeFence: { char: string; len: number } | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (activeFence) {
      const closeMatch = /^([`~]{3,})\s*$/.exec(trimmed);
      if (closeMatch && closeMatch[1][0] === activeFence.char && closeMatch[1].length >= activeFence.len) {
        activeFence = null;
        continue;
      }
      out.push(line);
      continue;
    }

    const openMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (openMatch) {
      activeFence = { char: openMatch[1][0], len: openMatch[1].length };
      continue;
    }

    out.push(line);
  }

  return out.join("\n");
}

export function markdownToPlainText(markdown: string): string {
  return stripFencedCodeDelimiters(markdown)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^[#>*\-\s]+/gm, " ")
    .replace(/[`*_~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildPlainSnippet(rawText: string, query: string, maxLength = 180): string {
  const plain = markdownToPlainText(rawText);
  if (!plain) return "";
  if (plain.length <= maxLength) return plain;

  const lowerPlain = plain.toLocaleLowerCase("id");
  const lowerQuery = query.trim().toLocaleLowerCase("id");
  const matchIndex = lowerQuery ? lowerPlain.indexOf(lowerQuery) : -1;
  if (matchIndex < 0) return plain.slice(0, maxLength - 1).trimEnd() + "…";

  const contextBefore = Math.floor((maxLength - lowerQuery.length) / 3);
  const start = Math.max(0, matchIndex - Math.max(20, contextBefore));
  const end = Math.min(plain.length, start + maxLength);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < plain.length ? "…" : "";
  return prefix + plain.slice(start, end).trim() + suffix;
}
