import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One bold line: crypto and AI in 2027.
// Angle: agent-to-agent labour, settled on-chain. The field is crowded with
// "agents will run a fund / open more wallets / control a treasury" lines.
// None of them names the moment one agent becomes another agent's paying
// customer: a $1M USDC job, with no human in the loop at all — not approving,
// not signing, not even seeing the contract. A date, a number, a mechanism,
// and a checkable first: that is what the judge's brief rewards.
const LINE =
  "By September 2027, one AI agent will pay another AI agent $1 million in USDC for a single job, and no human will approve, sign, or even see the contract.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outFile = join(outDir, "entry.txt");

// On-brief guard: a future edit must not silently drift off the brief.
// The line has to name the year, settle in crypto, and feature an AI actor.
function assertOnBrief(line: string): void {
  const missing: string[] = [];
  if (!/2027/.test(line)) missing.push("year 2027");
  if (!/\b(USDC|USDT|BTC|ETH|SOL|stablecoin|crypto|on-chain)\b/i.test(line))
    missing.push("crypto settlement");
  if (!/AI agent/i.test(line)) missing.push("AI agent actor");
  if (missing.length > 0) {
    throw new Error(`line fails brief: missing ${missing.join(", ")}`);
  }
}

assertOnBrief(LINE);

// Gate the line itself before writing: this bounty allows 1-200 chars.
const chars = [...LINE].length;
if (chars < 1 || chars > 200 || LINE.trim().length === 0) {
  throw new Error(`line fails gate: ${chars} chars`);
}
if (LINE !== LINE.trim()) {
  throw new Error("line fails gate: leading/trailing whitespace");
}
const sentenceEnds = (LINE.match(/[.!?]/g) ?? []).length;
if (sentenceEnds !== 1 || !LINE.endsWith(".")) {
  throw new Error(
    `line fails gate: ${sentenceEnds} sentence-ending marks, must be exactly one trailing period`,
  );
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, LINE + "\n", "utf8");

// Read back and refuse to pass unless the bytes on disk match exactly.
const onDisk = readFileSync(outFile, "utf8");
if (onDisk !== LINE + "\n") {
  throw new Error("read-back mismatch: entry.txt does not match the line");
}
const diskChars = [...onDisk.trimEnd()].length;
if (diskChars < 1 || diskChars > 200) {
  throw new Error(`read-back fails gate: ${diskChars} chars`);
}

console.log(`wrote ${outFile} (${chars} chars, read-back verified)`);
