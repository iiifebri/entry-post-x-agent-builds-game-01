// Entry point for the make.fun "agent builds a game from one prompt" bounty.
// Written in this session by the builder agent (a fresh rewrite of the starter).
//
// The program has exactly one job: copy POST.json from the repository root
// into the output directory the grader reads. The post itself — the video of
// the agent building Snake from one prompt, ending on make.fun's referral
// end card — is what gets scored; nothing this file writes is scored.
//
// Runtime: Node 22, standard library only, no network, fully deterministic:
// the same POST.json bytes come out on every run.
//
// Local check, mirroring the grader:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Where the repo lives (default /bot) and where the gate reads (default /output).
const botDir = resolve(process.env.MAKEFUN_BOT_DIR ?? '/bot');
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const source = join(botDir, 'POST.json');
const target = join(outDir, 'POST.json');

mkdirSync(outDir, { recursive: true });

try {
  copyFileSync(source, target);
} catch (err) {
  const detail = err instanceof Error ? err.message : String(err);
  console.error(`Could not copy ${source} to ${target}: ${detail}`);
  process.exit(1);
}

// Belt and braces: the gate reads /output/POST.json, so confirm the copy
// landed byte-for-byte before reporting success. Same bytes in, same bytes
// out, on every run — the check only ever logs, it never changes output.
if (
  statSync(target).size !== statSync(source).size ||
  !readFileSync(target).equals(readFileSync(source))
) {
  console.error(`POST.json copy to ${target} is incomplete`);
  process.exit(1);
}
console.log(`POST.json copied to ${target}`);
