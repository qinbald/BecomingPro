import { createHash } from "node:crypto";
import type { AllowedImageMime } from "../schemas/capture.ts";
import { HttpError } from "./http.ts";

export const MAX_IMAGE_DIMENSION = 4_096;
export const MAX_IMAGE_PIXELS = 16_777_216;

export type InspectedImage = {
  mime: AllowedImageMime;
  width: number;
  height: number;
  size: number;
  sha256: string;
};

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function readUInt32BE(bytes: Uint8Array, offset: number) {
  return (
    ((bytes[offset] << 24) >>> 0)
    + (bytes[offset + 1] << 16)
    + (bytes[offset + 2] << 8)
    + bytes[offset + 3]
  );
}

function readUInt32LE(bytes: Uint8Array, offset: number) {
  return (
    bytes[offset]
    + (bytes[offset + 1] << 8)
    + (bytes[offset + 2] << 16)
    + ((bytes[offset + 3] << 24) >>> 0)
  );
}

function readUInt16BE(bytes: Uint8Array, offset: number) {
  return (bytes[offset] << 8) + bytes[offset + 1];
}

function readUInt16LE(bytes: Uint8Array, offset: number) {
  return bytes[offset] + (bytes[offset + 1] << 8);
}

function asciiAt(bytes: Uint8Array, offset: number, length: number) {
  let out = "";
  for (let i = 0; i < length; i++) out += String.fromCharCode(bytes[offset + i]);
  return out;
}

function hasPngSignature(bytes: Uint8Array) {
  return bytes.byteLength >= 8 && PNG_SIGNATURE.every((value, idx) => bytes[idx] === value);
}

function hasJpegSignature(bytes: Uint8Array) {
  return bytes.byteLength >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function hasWebpSignature(bytes: Uint8Array) {
  return bytes.byteLength >= 12 && asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WEBP";
}

function parsePng(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.byteLength < 33) return null;
  const ihdrLen = readUInt32BE(bytes, 8);
  if (ihdrLen !== 13 || asciiAt(bytes, 12, 4) !== "IHDR") return null;

  const width = readUInt32BE(bytes, 16);
  const height = readUInt32BE(bytes, 20);
  const bitDepth = bytes[24];
  const colorType = bytes[25];
  const compression = bytes[26];
  const filter = bytes[27];
  const interlace = bytes[28];

  const validColorDepths: Record<number, number[]> = {
    0: [1, 2, 4, 8, 16],
    2: [8, 16],
    3: [1, 2, 4, 8],
    4: [8, 16],
    6: [8, 16],
  };
  if (!validColorDepths[colorType]?.includes(bitDepth) || compression !== 0 || filter !== 0 || interlace > 1) {
    return null;
  }

  let offset = 8;
  let seenIend = false;
  while (offset + 12 <= bytes.byteLength) {
    const chunkLength = readUInt32BE(bytes, offset);
    const chunkType = asciiAt(bytes, offset + 4, 4);
    const nextOffset = offset + 12 + chunkLength;
    if (nextOffset > bytes.byteLength) return null;
    if (chunkType === "IEND") {
      if (chunkLength !== 0 || nextOffset !== bytes.byteLength) return null;
      seenIend = true;
      break;
    }
    offset = nextOffset;
  }
  return seenIend ? { width, height } : null;
}

function isSofMarker(marker: number) {
  return marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
}

function parseJpeg(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.byteLength < 12) return null;
  if (bytes[bytes.byteLength - 2] !== 0xff || bytes[bytes.byteLength - 1] !== 0xd9) return null;

  let offset = 2;
  let width = 0;
  let height = 0;
  let seenSos = false;

  while (offset + 1 < bytes.byteLength) {
    if (bytes[offset] !== 0xff) return null;
    while (offset < bytes.byteLength && bytes[offset] === 0xff) offset++;
    if (offset >= bytes.byteLength) return null;

    const marker = bytes[offset++];
    if (marker === 0xd9) {
      return seenSos && width > 0 && height > 0 ? { width, height } : null;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;

    if (offset + 2 > bytes.byteLength) return null;
    const segmentLength = readUInt16BE(bytes, offset);
    if (segmentLength < 2 || offset + segmentLength > bytes.byteLength) return null;

    if (isSofMarker(marker)) {
      if (segmentLength < 7) return null;
      height = readUInt16BE(bytes, offset + 3);
      width = readUInt16BE(bytes, offset + 5);
    }

    offset += segmentLength;
    if (marker === 0xda) {
      seenSos = true;
      // Entropy-coded scan data runs until EOI (0xFF 0xD9) at end of file.
      return width > 0 && height > 0 ? { width, height } : null;
    }
  }
  return null;
}

function parseWebp(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.byteLength < 20) return null;
  const riffSize = readUInt32LE(bytes, 4);
  if (riffSize + 8 !== bytes.byteLength) return null;

  const chunkType = asciiAt(bytes, 12, 4);
  const chunkSize = readUInt32LE(bytes, 16);
  const chunkEnd = 20 + chunkSize + (chunkSize % 2);
  if (chunkEnd > bytes.byteLength) return null;

  if (chunkType === "VP8 ") {
    if (chunkSize < 10 || bytes.byteLength < 30) return null;
    if (bytes[23] !== 0x9d || bytes[24] !== 0x01 || bytes[25] !== 0x2a) return null;
    const width = readUInt16LE(bytes, 26) & 0x3fff;
    const height = readUInt16LE(bytes, 28) & 0x3fff;
    return { width, height };
  }

  if (chunkType === "VP8L") {
    if (chunkSize < 5 || bytes.byteLength < 25 || bytes[20] !== 0x2f) return null;
    const bits = readUInt32LE(bytes, 21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >>> 14) & 0x3fff) + 1;
    return { width, height };
  }

  if (chunkType === "VP8X") {
    if (chunkSize < 10 || bytes.byteLength < 30) return null;
    const width = 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16);
    const height = 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16);
    // Validate remaining RIFF chunks do not overflow file.
    let offset = chunkEnd;
    while (offset < bytes.byteLength) {
      if (offset + 8 > bytes.byteLength) return null;
      const subSize = readUInt32LE(bytes, offset + 4);
      const next = offset + 8 + subSize + (subSize % 2);
      if (next > bytes.byteLength) return null;
      offset = next;
    }
    return { width, height };
  }

  return null;
}

export function inspectRasterImage(bytes: Uint8Array, maxBytes: number): InspectedImage {
  if (bytes.byteLength === 0) {
    throw new HttpError(422, "EMPTY_IMAGE", "Berkas gambar tidak boleh kosong.");
  }
  if (bytes.byteLength > maxBytes) {
    throw new HttpError(413, "IMAGE_TOO_LARGE", "Ukuran gambar melebihi batas maksimal 5 MiB.");
  }

  let mime: AllowedImageMime | null = null;
  let dimensions: { width: number; height: number } | null = null;

  if (hasPngSignature(bytes)) {
    mime = "image/png";
    dimensions = parsePng(bytes);
  } else if (hasJpegSignature(bytes)) {
    mime = "image/jpeg";
    dimensions = parseJpeg(bytes);
  } else if (hasWebpSignature(bytes)) {
    mime = "image/webp";
    dimensions = parseWebp(bytes);
  } else {
    throw new HttpError(
      415,
      "UNSUPPORTED_IMAGE_FORMAT",
      "Format gambar tidak didukung. Unggah berkas PNG, JPEG, atau WebP yang valid.",
    );
  }

  if (!dimensions || dimensions.width < 1 || dimensions.height < 1) {
    throw new HttpError(422, "INVALID_IMAGE", "Berkas gambar rusak atau terpotong.");
  }
  if (
    dimensions.width > MAX_IMAGE_DIMENSION
    || dimensions.height > MAX_IMAGE_DIMENSION
    || dimensions.width * dimensions.height > MAX_IMAGE_PIXELS
  ) {
    throw new HttpError(
      422,
      "IMAGE_DIMENSIONS_EXCEEDED",
      "Dimensi gambar melebihi batas maksimal 4096×4096 piksel.",
    );
  }

  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return { mime, width: dimensions.width, height: dimensions.height, size: bytes.byteLength, sha256 };
}

const MIME_EXT: Record<AllowedImageMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function sanitizeOriginalFilename(raw: string | null | undefined, mime: AllowedImageMime): string {
  const fallback = "gambar." + MIME_EXT[mime];
  if (!raw) return fallback;
  const base = raw.split(/[\\/]/).pop() ?? "";
  const cleaned = base.replace(/[\u0000-\u001F\u007F<>:"|?*]/g, "").trim().slice(0, 200);
  return cleaned || fallback;
}
