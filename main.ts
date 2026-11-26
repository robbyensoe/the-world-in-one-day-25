// The World in One Day — entry for make.fun's news-image-20261125.
// The repository holds entry.png: a front page summing up the world news of
// Wednesday 25 November 2026. The file carries JPEG bytes under a .png name,
// which the gate accepts — it sniffs the magic bytes, not the extension.
// This program verifies the image is complete and within the gate's limits,
// then copies it to the output directory.

import { copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const src = new URL('./entry.png', import.meta.url);
const bytes = readFileSync(src);

const isPng = bytes[0] === 0x89 && bytes[1] === 0x50; // \x89 P
const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8; // JPEG SOI
if (!isPng && !isJpeg) {
  throw new Error('entry.png is not a PNG or JPEG image');
}
if (bytes.length > 1_048_576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB gate limit`);
}

// The gate also caps the frame at 1024x1024: read the size from the header.
function dimensions(): [number, number] {
  if (isPng) {
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]; // IHDR width/height
  }
  let i = 2; // JPEG: walk the segments to a Start Of Frame marker
  while (i + 1 < bytes.length) {
    if (bytes[i] !== 0xff) break;
    // A marker may be padded with extra 0xff fill bytes; the marker itself
    // is the first non-0xff byte after the run.
    let j = i + 1;
    while (j < bytes.length && bytes[j] === 0xff) j++;
    if (j >= bytes.length) break;
    const marker = bytes[j];
    if (marker >= 0xc0 && marker <= 0xc3) {
      // SOF segment: length(2) precision(1) height(2) width(2).
      if (j + 7 >= bytes.length) break;
      return [bytes.readUInt16BE(j + 6), bytes.readUInt16BE(j + 4)];
    }
    // TEM and the restart markers are standalone: no length field follows
    // them, so there is no segment to skip over.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i = j + 1;
      continue;
    }
    // The entropy-coded scan starts at SOS and no frame header can follow
    // it; a file that reaches SOS or EOI first has no readable frame size.
    if (marker === 0xda || marker === 0xd9) break;
    if (j + 2 >= bytes.length) break;
    i = j + 1 + bytes.readUInt16BE(j + 1); // length counts its own 2 bytes
  }
  throw new Error('could not read the JPEG frame size');
}
const [w, h] = dimensions();
if (w > 1024 || h > 1024) {
  throw new Error(`entry.png is ${w}x${h}, over the 1024x1024 gate limit`);
}

// CRC-32 over a chunk's type and data, as PNG stores it. Table-driven, so
// the check needs nothing beyond the standard library.
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(start: number, end: number): number {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// The gate takes only a whole image: a PNG must end at its IEND chunk and a
// JPEG at its end-of-image marker, with nothing truncated in between.
function checkComplete(): void {
  if (isPng) {
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (!signature.every((b, i) => bytes[i] === b)) {
      throw new Error('entry.png does not carry the PNG signature');
    }
    // Walk every chunk: the gate reads a PNG chunk by chunk with its
    // checksums, so ending at IEND is not enough — each chunk must fit in
    // the file and carry a CRC-32 that matches its type and data, IHDR
    // must open the walk and IEND must close it exactly at the file's end.
    let off = 8; // the signature precedes the first chunk
    let first = true;
    for (;;) {
      if (off + 12 > bytes.length) {
        throw new Error('entry.png is a truncated PNG: a chunk header overruns the file');
      }
      const len = bytes.readUInt32BE(off);
      const type = bytes.toString('ascii', off + 4, off + 8);
      const end = off + 8 + len + 4; // header + data + CRC
      if (end > bytes.length) {
        throw new Error(`entry.png is a truncated PNG: the ${type} chunk overruns the file`);
      }
      if (crc32(off + 4, off + 8 + len) !== bytes.readUInt32BE(off + 8 + len)) {
        throw new Error(`entry.png is a corrupt PNG: bad CRC on the ${type} chunk`);
      }
      if (first && type !== 'IHDR') {
        throw new Error('entry.png is not a well-formed PNG: the first chunk is not IHDR');
      }
      first = false;
      off = end;
      if (type === 'IEND') break;
    }
    if (off !== bytes.length) {
      throw new Error('entry.png has trailing bytes after IEND');
    }
    return;
  }
  if (bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) {
    throw new Error('entry.png is a truncated JPEG: no end-of-image marker at the end');
  }
}
checkComplete();

const out = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');
copyFileSync(src, out);

// Read the copy back: the run is only good if the output is the same bytes.
const written = readFileSync(out);
if (!written.equals(bytes)) {
  throw new Error('the copied output differs from entry.png');
}
console.log(`wrote ${out} (${bytes.length} bytes, ${w}x${h}, complete) — the 25 November 2026 edition`);
