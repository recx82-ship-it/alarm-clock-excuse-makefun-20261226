import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The clock is the narrator, so candidates earn points for clock-specific
// evidence (ringing, snooze, a stated time) and for a reversal at the end
// where the blame lands somewhere unexpected.
const LIMIT = 200;

interface Candidate { line: string; clockVoice: number; reversal: number }

const candidates: Candidate[] = [
  { line: "I rang at 7:00 sharp. He hit snooze, whispered 'five more minutes,' and somehow I am the one writing this note.", clockVoice: 5, reversal: 5 },
  { line: "Sorry he is late; my alarm went off, but his pillow filed a stronger argument.", clockVoice: 3, reversal: 3 },
  { line: "I beeped with my whole chest at 7:00 and he treated me like a suggestion with batteries.", clockVoice: 5, reversal: 4 },
  { line: "Please excuse him: the snooze button promised nine minutes and delivered a full lifestyle change.", clockVoice: 4, reversal: 4 },
  { line: "He set me for 7:00, argued with me at 7:01, and lost to his own blanket by 7:02.", clockVoice: 4, reversal: 3 },
];

function score(c: Candidate): number {
  const text = c.line.toLowerCase();
  let s = c.clockVoice * 10 + c.reversal * 10;
  if (/\d:\d\d/.test(text)) s += 6;               // a concrete time feels witnessed
  if (text.includes("snooze")) s += 5;
  if (text.includes("somehow")) s += 4;           // the shrug before the punchline
  if (c.line.length >= 90 && c.line.length <= 140) s += 6; // room for setup + twist
  if (c.line.length > LIMIT) s -= 1000;
  if (!/^[\x20-\x7e]+$/.test(c.line)) s -= 1000;  // ASCII only
  return s;
}

// Stable sort keeps pool order on ties, so the pick is deterministic.
const ranked = [...candidates].sort((a, b) => score(b) - score(a));
const winner = ranked[0].line;
if (winner.length < 1 || winner.length > LIMIT) throw new Error("winner breaks the gate");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== winner) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars: ${readBack}`);
