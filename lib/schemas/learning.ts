import { z } from "zod";

export const idSchema = z.uuid();
export const titleSchema = z.string().trim().min(1).max(200);
export const slugSchema = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const orderSchema = z.number().int().min(0).max(1_000_000);
export const summarySchema = z.string().max(1_000);
export const markdownSchema = z.string().refine(
  (body) => new TextEncoder().encode(body).byteLength <= 100 * 1024,
);
export const stateSchema = z.enum(["OUTLINE", "READY"]);
export const statusSchema = z.enum(["NOT_STARTED", "IN_PROGRESS", "UNDERSTOOD", "REVIEW"]);
export const outcomeTextSchema = z.string().trim().min(1).max(1_000);
export const selfChecksSchema = z.array(z.strictObject({
  question: z.string().trim().min(1).max(2_000),
  answer: z.string().trim().min(1).max(2_000),
})).max(10);

export function parseSelfChecks(raw: string) {
  try {
    return selfChecksSchema.safeParse(JSON.parse(raw));
  } catch {
    return selfChecksSchema.safeParse(null);
  }
}

const moduleFields = {
  title: titleSchema,
  summary: summarySchema.nullable().optional(),
  sortOrder: orderSchema.optional(),
};
export const moduleCreate = z.strictObject({ ...moduleFields, slug: slugSchema.optional() });
export const modulePatch = z.strictObject({ ...moduleFields, archived: z.boolean() }).partial();

const topicFields = {
  title: titleSchema,
  summary: summarySchema.optional(),
  sortOrder: orderSchema.optional(),
  prerequisiteText: summarySchema.nullable().optional(),
  bodyMarkdown: markdownSchema.optional(),
};
export const topicCreate = z.strictObject({
  ...topicFields, moduleId: idSchema, slug: slugSchema.optional(),
});
export const versionSchema = z.number().int().min(1).max(2_147_483_647);
export const topicPatch = z.strictObject({
  ...topicFields,
  status: statusSchema,
  contentState: stateSchema,
  archived: z.boolean(),
  bookmarked: z.boolean(),
  selfChecks: selfChecksSchema,
}).partial().extend({ expectedVersion: versionSchema });

export const outcomeCreate = z.strictObject({ text: outcomeTextSchema, sortOrder: orderSchema.optional() });
export const outcomePatch = outcomeCreate.partial().extend({ checked: z.boolean().optional() });
