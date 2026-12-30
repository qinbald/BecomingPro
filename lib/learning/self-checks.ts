import { parseSelfChecks } from "../schemas/learning.ts";

export type SelfCheckItem = { question: string; answer: string };

export function parseSelfChecksSafe(raw: string): { items: SelfCheckItem[]; invalid: boolean } {
  const parsed = parseSelfChecks(raw);
  if (!parsed.success) {
    return { items: [], invalid: true };
  }
  return { items: parsed.data, invalid: false };
}
