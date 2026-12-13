// Taste of Home: One Line, One Trick
// Writes one home recipe line (dish + the single trick) to entry.txt.
// Node 22, stdlib only, no network, fully deterministic.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one natural utterance, one line, 1-200 characters.
// Dish: crisp-skin pan-seared chicken thighs. The trick: skin down in a
// cold, oilless pan, pressed under a 2 kg cast-iron teapot full of water.
const ENTRY =
  "每周日准时18:30，妈妈把鸡腿排皮朝下放进冷锅，不放一滴油，压上爸爸老周装满水的2公斤铸铁茶壶，小火煎9分钟才翻面，另一面再煎3分钟，鸡油滋滋冒出，金黄鸡皮鼓起气泡，一刀下去咔嚓脆响，热汁淌满盘子，香气灌满客厅，老周每天早上还跟棋友炫耀壶身发亮是六年喝普洱养出的包浆，没人敢说那是312顿鸡腿排蹭出来的。";

// Gate checks, mirroring the sealed scorer: UTF-8 text, 1-200 characters
// (counted in code points), not only whitespace, exactly one line.
function validateEntry(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > 200) {
    throw new Error(`entry is ${chars.length} characters, must be 1-200`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // The brief requires a named dish and the one trick.
  if (!text.includes("鸡腿排")) {
    throw new Error("entry names no dish");
  }
  if (!text.includes("铸铁茶壶")) {
    throw new Error("entry names no trick");
  }
  // One natural utterance: no trailing newline, no leading/trailing space.
  if (text !== text.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
}

// Byte-level self-check: the file on disk must be exactly the UTF-8 bytes
// of ENTRY, with nothing appended (no newline, no BOM).
function verifyWritten(outPath: string): void {
  const bytes = readFileSync(outPath);
  const expected = Buffer.from(ENTRY, "utf8");
  if (!bytes.equals(expected)) {
    throw new Error(
      `entry.txt is ${bytes.length} bytes, expected ${expected.length}`,
    );
  }
}

function main(): void {
  validateEntry(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and confirm the bytes are exactly what we wrote.
  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt differs from ENTRY");
  }
  verifyWritten(outPath);
  console.log(`wrote ${outPath} (${[...ENTRY].length} characters)`);
}

main();
