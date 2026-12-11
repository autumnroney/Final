// shared/diff.ts: word-level redline diff for regulation text. No dependencies.
// TypeScript port of rule-radar/app/static/diff.js (same algorithm, same 0.35 threshold):
//   1. LCS over whole paragraphs (exact match).
//   2. Runs of deleted + inserted paragraphs are paired in order; a pair with word-overlap
//      similarity >= 0.35 becomes "edited" with a word-level LCS diff; otherwise "removed" + "added".
// Size guards (ADR 0004): word level a*b > 4M cells -> whole del + ins; paragraph level
// old*new > 4M -> everything old "removed", everything new "added". Either sets `coarse: true`.

import type { DiffBlock, DiffPart, DiffResult, DiffStats } from "./types";

export const MAX_LCS_CELLS = 4_000_000;
export const SIMILARITY_THRESHOLD = 0.35;

type Op<T> = { t: "same"; a: T; b: T } | { t: "del"; a: T } | { t: "ins"; b: T };

function lcsOps<T>(a: readonly T[], b: readonly T[], eq: (x: T, y: T) => boolean): Op<T>[] {
  const n = a.length, m = b.length;
  // dp[i][j] = LCS length of a[i:] and b[j:]
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    const row = dp[i], next = dp[i + 1];
    for (let j = m - 1; j >= 0; j--) {
      row[j] = eq(a[i], b[j]) ? next[j + 1] + 1 : Math.max(next[j], row[j + 1]);
    }
  }
  const ops: Op<T>[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (eq(a[i], b[j])) { ops.push({ t: "same", a: a[i], b: b[j] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) ops.push({ t: "del", a: a[i++] });
    else ops.push({ t: "ins", b: b[j++] });
  }
  while (i < n) ops.push({ t: "del", a: a[i++] });
  while (j < m) ops.push({ t: "ins", b: b[j++] });
  return ops;
}

/** Words and the whitespace between them, so joining the tokens restores the text exactly. */
export function tokenize(s: string): string[] {
  return s.match(/\s+|[^\s]+/g) ?? [];
}

/** Share of distinct (lower-cased) words in common, relative to the larger word set. */
export function similarity(x: string, y: string): number {
  const wx = new Set(x.toLowerCase().split(/\s+/)), wy = new Set(y.toLowerCase().split(/\s+/));
  let shared = 0;
  for (const w of wx) if (wy.has(w)) shared++;
  return shared / Math.max(wx.size, wy.size, 1);
}

/** Word-level diff of one paragraph pair. `coarse` is true when the size guard kicked in. */
export function wordDiff(oldText: string, newText: string): { parts: DiffPart[]; coarse: boolean } {
  const a = tokenize(oldText), b = tokenize(newText);
  if (a.length * b.length > MAX_LCS_CELLS) {
    return { parts: [{ t: "del", text: oldText }, { t: "ins", text: newText }], coarse: true };
  }
  const out: DiffPart[] = [];
  for (const op of lcsOps(a, b, (x, y) => x === y)) {
    const text = op.t === "ins" ? op.b : op.a;
    const last = out[out.length - 1];
    if (last && last.t === op.t) last.text += text;
    else out.push({ t: op.t, text });
  }
  return { parts: out, coarse: false };
}

const countWords = (s: string): number => (s.trim() ? s.trim().split(/\s+/).length : 0);

export function diffParagraphs(oldParas: string[], newParas: string[]): DiffResult {
  const blocks: DiffBlock[] = [];
  const stats: DiffStats = { added: 0, removed: 0, editedParas: 0 };

  // Paragraph-level guard: skip the LCS entirely for huge inputs.
  if (oldParas.length * newParas.length > MAX_LCS_CELLS) {
    for (const d of oldParas) { stats.removed += countWords(d); blocks.push({ kind: "removed", text: d }); }
    for (const s of newParas) { stats.added += countWords(s); blocks.push({ kind: "added", text: s }); }
    return { blocks, stats, coarse: true };
  }

  let coarse = false;
  const ops = lcsOps(oldParas, newParas, (x, y) => x === y);
  let k = 0;
  while (k < ops.length) {
    const op = ops[k];
    if (op.t === "same") { blocks.push({ kind: "same", text: op.a }); k++; continue; }
    // Collect a run of deletions and insertions, then pair similar paragraphs in order.
    const dels: string[] = [], ins: string[] = [];
    while (k < ops.length) {
      const o = ops[k];
      if (o.t === "same") break;
      if (o.t === "del") dels.push(o.a); else ins.push(o.b);
      k++;
    }
    const n = Math.max(dels.length, ins.length);
    for (let i = 0; i < n; i++) {
      const d = dels[i] as string | undefined, s = ins[i] as string | undefined;
      if (d !== undefined && s !== undefined && similarity(d, s) >= SIMILARITY_THRESHOLD) {
        const wd = wordDiff(d, s);
        if (wd.coarse) coarse = true;
        for (const p of wd.parts) {
          if (p.t === "ins") stats.added += countWords(p.text);
          if (p.t === "del") stats.removed += countWords(p.text);
        }
        stats.editedParas++;
        blocks.push({ kind: "edited", parts: wd.parts });
      } else {
        if (d !== undefined) { stats.removed += countWords(d); blocks.push({ kind: "removed", text: d }); }
        if (s !== undefined) { stats.added += countWords(s); blocks.push({ kind: "added", text: s }); }
      }
    }
  }
  return { blocks, stats, coarse };
}
