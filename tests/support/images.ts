function uint32BE(value: number) {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

function uint32LE(value: number) {
  return [value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff];
}

function asciiBytes(text: string) {
  return [...text].map((ch) => ch.charCodeAt(0));
}

export function makeMinimalPng(width = 2, height = 2, paddingBytes = 0): Uint8Array {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const ihdrData = [
    ...uint32BE(width),
    ...uint32BE(height),
    8, // bit depth
    2, // RGB
    0, // compression
    0, // filter
    0, // interlace
  ];
  const ihdrChunk = [...uint32BE(ihdrData.length), ...asciiBytes("IHDR"), ...ihdrData, 0, 0, 0, 0];
  const idatData = new Array(Math.max(4, paddingBytes)).fill(0x42);
  const idatChunk = [...uint32BE(idatData.length), ...asciiBytes("IDAT"), ...idatData, 0, 0, 0, 0];
  const iendChunk = [...uint32BE(0), ...asciiBytes("IEND"), 0, 0, 0, 0];
  return new Uint8Array([...sig, ...ihdrChunk, ...idatChunk, ...iendChunk]);
}

export function makeMinimalJpeg(width = 16, height = 12): Uint8Array {
  // SOI + SOF0 (baseline) + SOS + minimal scan + EOI
  const sof0Payload = [
    8, // precision
    (height >>> 8) & 0xff, height & 0xff,
    (width >>> 8) & 0xff, width & 0xff,
    1, // components
    1, 0x11, 0,
  ];
  const sof0Length = sof0Payload.length + 2;
  const sosPayload = [1, 1, 0x00, 0, 63, 0];
  const sosLength = sosPayload.length + 2;
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xc0, (sof0Length >>> 8) & 0xff, sof0Length & 0xff, ...sof0Payload,
    0xff, 0xda, (sosLength >>> 8) & 0xff, sosLength & 0xff, ...sosPayload,
    0x00, 0x11, 0x22,
    0xff, 0xd9,
  ]);
}

export function makeMinimalWebp(width = 8, height = 6): Uint8Array {
  // Lossless VP8L: signature 0x2F + 4-byte packed (width-1, height-1)
  const bits = ((width - 1) & 0x3fff) | (((height - 1) & 0x3fff) << 14);
  const vp8lPayload = [0x2f, ...uint32LE(bits), 0x00];
  const chunkSize = vp8lPayload.length;
  const riffSize = 4 + 8 + chunkSize + (chunkSize % 2);
  return new Uint8Array([
    ...asciiBytes("RIFF"),
    ...uint32LE(riffSize),
    ...asciiBytes("WEBP"),
    ...asciiBytes("VP8L"),
    ...uint32LE(chunkSize),
    ...vp8lPayload,
  ]);
}
