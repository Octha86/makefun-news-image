// Entry program for the 4 December 2026 news-image bounty.
//
// The front page itself is drawn ahead of time and stored in this repository
// as entry.png (1024x1024, under 1 MiB). This program's only job is to place
// those exact bytes at /output/entry.png, after checking the file really is
// the PNG it claims to be, so a corrupt or swapped image fails loudly here
// instead of silently reaching the judge.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [join(here, "entry.png"), join(process.cwd(), "entry.png")];
const source = candidates.find((path) => existsSync(path));
if (!source) {
  throw new Error(`entry.png not found next to the program or in ${process.cwd()}`);
}

const bytes = readFileSync(source);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (bytes.length < 24 || !pngMagic.every((value, index) => bytes[index] === value)) {
  throw new Error("entry.png does not start with a PNG signature");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}
if (statSync(source).size > 1024 * 1024) {
  throw new Error("entry.png is over the 1 MiB limit");
}
// The gate wants a whole image: the PNG must end with its IEND chunk.
const iend = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
if (!bytes.subarray(bytes.length - iend.length).equals(iend)) {
  throw new Error("entry.png is truncated: no IEND chunk at the end");
}

mkdirSync("/output", { recursive: true });
copyFileSync(source, "/output/entry.png");
console.log(`wrote /output/entry.png (${width}x${height}, ${bytes.length} bytes)`);
