import { randomUUID } from "node:crypto";

export const METADATA_BODY_LIMIT = 512 * 1024;
export const IMAGE_MULTIPART_LIMIT = 6 * 1024 * 1024;
export const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function errorResponse(error: HttpError, requestId = randomUUID()) {
  return Response.json({ error: { code: error.code, message: error.message, requestId } }, {
    status: error.status,
    headers: PRIVATE_HEADERS,
  });
}

export function localAccessDenied() {
  return errorResponse(new HttpError(403, "LOCAL_ACCESS_ONLY", "Gunakan alamat lokal NetPath yang dikonfigurasi."));
}

export async function readMetadataJson(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new HttpError(415, "UNSUPPORTED_MEDIA_TYPE", "Gunakan Content-Type application/json.");
  }

  const tooLarge = new HttpError(413, "BODY_TOO_LARGE", "Ukuran JSON melebihi 512 KiB.");
  const malformed = new HttpError(400, "INVALID_JSON", "Isi permintaan harus berupa JSON UTF-8 yang valid.");
  const declaredSize = request.headers.get("content-length");
  if (declaredSize !== null) {
    if (!/^\d+$/.test(declaredSize)) throw malformed;
    if (Number(declaredSize) > METADATA_BODY_LIMIT) throw tooLarge;
  }
  if (!request.body) throw malformed;

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const parts: string[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > METADATA_BODY_LIMIT) throw tooLarge;
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    return JSON.parse(parts.join(""));
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error instanceof HttpError ? error : malformed;
  } finally {
    reader.releaseLock();
  }
}

export async function readOptionalMetadataJson(request: Request): Promise<unknown | undefined> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  const declaredSize = request.headers.get("content-length");
  if (!contentType) {
    if (declaredSize !== null && declaredSize !== "0") {
      throw new HttpError(415, "UNSUPPORTED_MEDIA_TYPE", "Gunakan Content-Type application/json.");
    }
    return undefined;
  }
  return readMetadataJson(request);
}

export async function readBoundedMultipart(
  request: Request,
  limit = IMAGE_MULTIPART_LIMIT,
): Promise<FormData> {
  const rawContentType = request.headers.get("content-type") ?? "";
  const mediaType = rawContentType.split(";", 1)[0].trim().toLowerCase();
  if (mediaType !== "multipart/form-data") {
    throw new HttpError(415, "UNSUPPORTED_MEDIA_TYPE", "Gunakan Content-Type multipart/form-data untuk unggahan gambar.");
  }

  const tooLarge = new HttpError(413, "BODY_TOO_LARGE", "Ukuran permintaan unggah melebihi batas maksimal 6 MiB.");
  const malformed = new HttpError(400, "INVALID_MULTIPART", "Data multipart tidak valid.");
  const declaredSize = request.headers.get("content-length");
  if (declaredSize !== null) {
    if (!/^\d+$/.test(declaredSize)) throw malformed;
    if (Number(declaredSize) > limit) throw tooLarge;
  }
  if (!request.body) throw malformed;

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw tooLarge;
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error instanceof HttpError ? error : malformed;
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return await new Response(combined, { headers: { "content-type": rawContentType } }).formData();
  } catch {
    throw malformed;
  }
}

export async function readBoundedJsonBytes(
  request: Request,
  limit: number,
  tooLargeMessage = "Ukuran snapshot melebihi batas maksimal 64 MiB.",
): Promise<{ bytes: Uint8Array; text: string }> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new HttpError(415, "UNSUPPORTED_MEDIA_TYPE", "Gunakan Content-Type application/json.");
  }

  const tooLarge = new HttpError(413, "BODY_TOO_LARGE", tooLargeMessage);
  const malformed = new HttpError(400, "INVALID_JSON", "Isi snapshot harus berupa JSON UTF-8 yang valid.");
  const declaredSize = request.headers.get("content-length");
  if (declaredSize !== null) {
    if (!/^\d+$/.test(declaredSize)) throw malformed;
    if (Number(declaredSize) > limit) throw tooLarge;
  }
  if (!request.body) throw malformed;

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunks: Uint8Array[] = [];
  const parts: string[] = [];
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw tooLarge;
      chunks.push(value);
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error instanceof HttpError ? error : malformed;
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { bytes, text: parts.join("") };
}
