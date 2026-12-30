import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Prisma, PrismaClient } from "../../generated/prisma/client";
import {
  noteKindSchema,
  resourceOriginSchema,
  resourceStudyStatusSchema,
  resourceTypeSchema,
} from "../schemas/capture";
import { idSchema, stateSchema, statusSchema } from "../schemas/learning";
import { loadConfig } from "./config";
import { getDatabase, prismaErrorCode, WorkspaceNotReadyError } from "./db";
import { allowsLocalRequest } from "./guard";
import {
  errorResponse,
  HttpError,
  localAccessDenied,
  PRIVATE_HEADERS,
  readBoundedMultipart,
  readMetadataJson,
  readOptionalMetadataJson,
} from "./http";
import { withLearningWrite } from "./learning";
import { WriteBusyError } from "./mutation-gate";

export const localConfig = loadConfig();

const boolParam = z.enum(["true", "false"]).transform((value) => value === "true");
const queryBase = {
  includeArchived: boolParam.default(false),
  limit: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(100)).default(25),
  offset: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(10_000)).default(0),
};

export const modulesQuery = z.strictObject(queryBase);
export const topicsQuery = z.strictObject({
  ...queryBase,
  moduleId: idSchema.optional(),
  status: statusSchema.optional(),
  contentState: stateSchema.optional(),
  q: z.string().trim().max(200).optional(),
});
export const notesQuery = z.strictObject({
  ...queryBase,
  topicId: idSchema.optional(),
  kind: noteKindSchema.optional(),
  pinned: boolParam.optional(),
  tag: z.string().trim().max(100).optional(),
  q: z.string().trim().max(200).optional(),
});
export const resourcesQuery = z.strictObject({
  ...queryBase,
  topicId: idSchema.optional(),
  scope: z.enum(["global", "topic"]).optional(),
  type: resourceTypeSchema.optional(),
  studyStatus: resourceStudyStatusSchema.optional(),
  origin: resourceOriginSchema.optional(),
  q: z.string().trim().max(200).optional(),
});
export const searchQuery = z.strictObject({
  q: z.string().trim().max(200).default(""),
  type: z.enum(["all", "topic", "note", "resource"]).default("all"),
  limit: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(25)).default(25),
  offset: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(10_000)).default(0),
});

export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new HttpError(422, "INVALID_INPUT", "Periksa kembali isian permintaan.");
  return parsed.data;
}

export function query<S extends z.ZodType>(schema: S, request: Request) {
  return parseInput(schema, Object.fromEntries(new URL(request.url).searchParams));
}

export function recordId(id: string) {
  return parseInput(idSchema, id);
}

export function learningJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: PRIVATE_HEADERS });
}

function learningError(error: unknown) {
  if (error instanceof HttpError) return errorResponse(error);
  const code = prismaErrorCode(error);
  if (code === "P2002") return errorResponse(new HttpError(409, "SLUG_CONFLICT", "Slug sudah dipakai."));
  if (code === "P2025") return errorResponse(new HttpError(404, "NOT_FOUND", "Record tidak ditemukan."));
  if (error instanceof WorkspaceNotReadyError || code === "P2021") {
    return errorResponse(new HttpError(503, "WORKSPACE_NOT_READY", "Siapkan penyimpanan dengan migrasi dan seed."));
  }
  if (error instanceof WriteBusyError || code === "P1008" || code === "SQLITE_BUSY") {
    return errorResponse(new HttpError(503, "DATABASE_BUSY", "Penyimpanan sedang sibuk. Coba lagi."));
  }
  const requestId = randomUUID();
  console.error("LEARNING_FAILED", requestId);
  return errorResponse(new HttpError(500, "LEARNING_FAILED", "Data pembelajaran tidak dapat diproses."), requestId);
}

async function serve(request: Request, run: (db: PrismaClient) => Promise<Response>) {
  if (!allowsLocalRequest(request.headers, request.method, localConfig)) return localAccessDenied();
  try {
    return await run(await getDatabase());
  } catch (error) {
    return learningError(error);
  }
}

export function learningRead(request: Request, run: (db: PrismaClient) => Promise<Response>) {
  return serve(request, run);
}

export function learningWrite<S extends z.ZodType>(
  request: Request,
  schema: S,
  run: (tx: Prisma.TransactionClient, data: z.output<S>) => Promise<unknown>,
  status = 200,
) {
  return serveMutation(request, async () => {
    const data = parseInput(schema, await readMetadataJson(request));
    return (tx) => run(tx, data);
  }, status);
}

export function learningOptionalWrite<S extends z.ZodType>(
  request: Request,
  schema: S,
  run: (tx: Prisma.TransactionClient, data: z.output<S> | undefined) => Promise<unknown>,
  status = 204,
) {
  return serveMutation(request, async () => {
    const raw = await readOptionalMetadataJson(request);
    const data = raw === undefined ? undefined : parseInput(schema, raw);
    return (tx) => run(tx, data);
  }, status);
}

export function learningMultipartWrite(
  request: Request,
  run: (tx: Prisma.TransactionClient, form: FormData) => Promise<unknown>,
  status = 201,
) {
  return serveMutation(request, async () => {
    const form = await readBoundedMultipart(request);
    return (tx) => run(tx, form);
  }, status);
}

export function learningAction(request: Request, run: (tx: Prisma.TransactionClient) => Promise<unknown>) {
  return serveMutation(request, async () => run, 204);
}

function serveMutation(
  request: Request,
  prepare: () => Promise<(tx: Prisma.TransactionClient) => Promise<unknown>>,
  status: number,
) {
  return serve(request, async (db) => {
    const epoch = parseInput(idSchema, request.headers.get("x-netpath-epoch"));
    const work = await prepare();
    const result = await withLearningWrite(db, epoch, work);
    return status === 204
      ? new Response(null, { status, headers: PRIVATE_HEADERS })
      : learningJson({ data: result }, status);
  });
}
