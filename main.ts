// news-image-20261128 — "Sum up 28 November's world news in one image" (make.fun).
//
// The entry is a single front-page image: THE WORLD TODAY, Saturday 28 November
// 2026, six panels covering the day's biggest stories — the blast beside a school
// in Kunar, Afghanistan that killed 10 people (mostly students) and wounded about
// 110; Taiwan's local elections, held as China sent 33 warplanes and 8 warships
// around the island, with the opposition Kuomintang holding Taipei and New Taipei;
// Russia's claim of downing a record 1,246 Ukrainian drones overnight, with nine
// killed in Ukraine and Kyiv proposing a Black Sea ceasefire; the US disabling the
// ship Pacific Archer, which it said tried to breach the Iran blockade; the
// conservative landslide in Australia's Victoria state election, ending 12 years
// of Labor government; and Kenyan doomsday cult leader Paul Mackenzie being found
// guilty of the manslaughter of 123 followers. The footer strip adds the Myanmar
// wedding airstrike that killed about 20, Germany passing a record €556bn budget,
// Spain voting on Sunday with the right leading the polls, and the Israeli strike
// that killed two MSF staff in Gaza.
//
// The program is deliberately trivial and deterministic: it copies the image
// shipped beside it to the grader's output directory, so both graded runs
// write byte-identical files. The image itself is a whole JPEG (named entry.png,
// as the rules allow), 1024x1024 and under 1 MiB, within the gate's limits.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const ENTRY_FILE = 'entry.png';
const MAX_BYTES = 1048576;

function handIn(imageName: string, outDir: string): void {
  const src = new URL(`./${imageName}`, import.meta.url);
  if (!existsSync(src)) {
    throw new Error(`${imageName} is missing — cannot hand in a blank image`);
  }
  const size = statSync(src).size;
  if (size === 0 || size > MAX_BYTES) {
    throw new Error(`${imageName} is ${size} bytes — outside the gate's 1 MiB cap`);
  }
  // The shipped file must actually be a JPEG, not just any file under the cap:
  // a JPEG always starts with the SOI marker FF D8 FF.
  const head = readFileSync(src).subarray(0, 3);
  if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) {
    throw new Error(`${imageName} is not a JPEG (missing FF D8 FF header)`);
  }
  // Only ever create the output directory if needed; never delete it or
  // anything inside it — the grader owns /output, we only add our file.
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, imageName);
  copyFileSync(src, dest);
  // Self-check: the handed-in file must be byte-identical to the shipped one,
  // so a partial or corrupted copy fails loudly instead of silently.
  const digest = (path: string | URL): string =>
    createHash('sha256').update(readFileSync(path)).digest('hex');
  if (digest(src) !== digest(dest)) {
    throw new Error(`${imageName} was not copied byte-identically to ${dest}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
handIn(ENTRY_FILE, outDir);
