import { illustrationImageFields, illustrationJsonCreate } from "../../../../../lib/schemas/capture";
import { HttpError } from "../../../../../lib/server/http";
import {
  addImageIllustration,
  addJsonIllustration,
  listTopicIllustrations,
} from "../../../../../lib/server/illustrations";
import {
  learningJson,
  learningMultipartWrite,
  learningRead,
  learningWrite,
  localConfig,
  parseInput,
  recordId,
} from "../../../../../lib/server/learning-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

const ALLOWED_MULTIPART_FIELDS = new Set(["kind", "title", "alt", "caption", "source", "sortOrder", "file", "image"]);

function extractMultipartPayload(form: FormData) {
  for (const key of form.keys()) {
    if (!ALLOWED_MULTIPART_FIELDS.has(key)) {
      throw new HttpError(422, "INVALID_INPUT", "Terdapat bidang permintaan yang tidak dikenali.");
    }
  }

  const fileEntries = [...form.getAll("file"), ...form.getAll("image")];
  if (fileEntries.length !== 1 || !(fileEntries[0] instanceof File)) {
    throw new HttpError(422, "MISSING_IMAGE", "Sertakan tepat satu berkas gambar pada bidang file.");
  }
  const file = fileEntries[0];

  const readText = (name: string) => {
    const values = form.getAll(name);
    if (values.length === 0) return undefined;
    if (values.length > 1 || typeof values[0] !== "string") {
      throw new HttpError(422, "INVALID_INPUT", "Periksa kembali isian metadata ilustrasi.");
    }
    return values[0];
  };

  const rawSortOrder = readText("sortOrder")?.trim();
  let sortOrder: number | undefined;
  if (rawSortOrder !== undefined && rawSortOrder !== "") {
    if (!/^\d+$/.test(rawSortOrder)) {
      throw new HttpError(422, "INVALID_INPUT", "Urutan ilustrasi harus berupa bilangan bulat non-negatif.");
    }
    sortOrder = Number(rawSortOrder);
  }

  const fields = parseInput(illustrationImageFields, {
    kind: readText("kind"),
    title: readText("title"),
    alt: readText("alt"),
    caption: readText("caption"),
    source: readText("source"),
    sortOrder,
  });

  return { file, fields };
}

export function GET(request: Request, { params }: Context) {
  return learningRead(
    request,
    async (db) => learningJson({ data: await listTopicIllustrations(db, recordId((await params).id)) }),
  );
}

export function POST(request: Request, { params }: Context) {
  const mediaType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (mediaType === "multipart/form-data") {
    return learningMultipartWrite(request, async (tx, form) => {
      const topicId = recordId((await params).id);
      const { file, fields } = extractMultipartPayload(form);
      const bytes = new Uint8Array(await file.arrayBuffer());
      return addImageIllustration(tx, topicId, fields, bytes, file.name, {
        maxImageBytes: localConfig.maxImageBytes,
        maxTotalImageBytes: localConfig.maxTotalImageBytes,
      });
    }, 201);
  }

  return learningWrite(
    request,
    illustrationJsonCreate,
    async (tx, data) => addJsonIllustration(tx, recordId((await params).id), data),
    201,
  );
}
