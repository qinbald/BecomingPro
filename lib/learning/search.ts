import { buildPlainSnippet, markdownToPlainText } from "../markdown/policy.ts";

export type SearchMatchTier = 0 | 1 | 2 | 3;

export function rankTextMatch(
  query: string,
  title: string,
  secondaryFields: readonly (string | null | undefined)[],
): { tier: SearchMatchTier; snippetSource: string } | null {
  const needle = query.trim().toLocaleLowerCase("id");
  if (!needle) return null;

  const lowerTitle = title.toLocaleLowerCase("id");
  if (lowerTitle === needle) {
    return { tier: 0, snippetSource: secondaryFields.find((value) => Boolean(value?.trim())) ?? title };
  }
  if (lowerTitle.startsWith(needle)) {
    return { tier: 1, snippetSource: secondaryFields.find((value) => Boolean(value?.trim())) ?? title };
  }
  if (lowerTitle.includes(needle)) {
    return { tier: 2, snippetSource: secondaryFields.find((value) => Boolean(value?.trim())) ?? title };
  }

  for (const field of secondaryFields) {
    if (!field) continue;
    const plain = markdownToPlainText(field);
    if (plain.toLocaleLowerCase("id").includes(needle) || field.toLocaleLowerCase("id").includes(needle)) {
      return { tier: 3, snippetSource: field };
    }
  }
  return null;
}

export function makeSearchSnippet(source: string, query: string): string {
  return buildPlainSnippet(source, query, 180);
}
