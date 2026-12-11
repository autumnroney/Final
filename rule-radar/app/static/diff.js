// Word-level redline diff for regulation text. No dependencies.
// Works in two passes: first match whole paragraphs, then diff words inside
// paragraphs that were edited, so long sections stay fast.

function lcsOps(a, b, eq) {
  const n = a.length, m = b.length;
  // dp[i][j] = LCS length of a[i:] and b[j:]
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = eq(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = [];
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

function tokenize(s) {
  return s.match(/\s+|[^\s]+/g) || [];
}

function similarity(x, y) {
  const wx = new Set(x.toLowerCase().split(/\s+/)), wy = new Set(y.toLowerCase().split(/\s+/));
  let shared = 0;
  for (const w of wx) if (wy.has(w)) shared++;
  return shared / Math.max(wx.size, wy.size, 1);
}

function wordDiff(oldText, newText) {
  const a = tokenize(oldText), b = tokenize(newText);
  if (a.length * b.length > 4_000_000) {
    return [{ t: "del", text: oldText }, { t: "ins", text: newText }];
  }
  const out = [];
  for (const op of lcsOps(a, b, (x, y) => x === y)) {
    const text = op.t === "ins" ? op.b : op.a;
    const last = out[out.length - 1];
    if (last && last.t === op.t) last.text += text;
    else out.push({ t: op.t, text });
  }
  return out;
}

/**
 * Diff two lists of paragraphs.
 * Returns blocks: {kind: "same"|"added"|"removed"|"edited", text?, parts?}
 * and stats {added, removed} counted in words.
 */
export function diffParagraphs(oldParas, newParas) {
  const ops = lcsOps(oldParas, newParas, (x, y) => x === y);
  const blocks = [];
  const stats = { added: 0, removed: 0, editedParas: 0 };
  const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);

  let k = 0;
  while (k < ops.length) {
    if (ops[k].t === "same") { blocks.push({ kind: "same", text: ops[k].a }); k++; continue; }
    // Collect a run of deletions and insertions, then pair similar paragraphs.
    const dels = [], ins = [];
    while (k < ops.length && ops[k].t !== "same") {
      if (ops[k].t === "del") dels.push(ops[k].a); else ins.push(ops[k].b);
      k++;
    }
    const n = Math.max(dels.length, ins.length);
    for (let i = 0; i < n; i++) {
      const d = dels[i], s = ins[i];
      if (d !== undefined && s !== undefined && similarity(d, s) >= 0.35) {
        const parts = wordDiff(d, s);
        for (const p of parts) {
          if (p.t === "ins") stats.added += words(p.text);
          if (p.t === "del") stats.removed += words(p.text);
        }
        stats.editedParas++;
        blocks.push({ kind: "edited", parts });
      } else {
        if (d !== undefined) { stats.removed += words(d); blocks.push({ kind: "removed", text: d }); }
        if (s !== undefined) { stats.added += words(s); blocks.push({ kind: "added", text: s }); }
      }
    }
  }
  return { blocks, stats };
}

/** Pull readable paragraphs out of an eCFR section XML document. */
export function xmlToParagraphs(xmlText) {
  if (!xmlText || !xmlText.trim()) return [];
  const doc = new DOMParser().parseFromString(xmlText, "text/xml");
  if (doc.getElementsByTagName("parsererror").length) return [];
  const keep = new Set(["HEAD", "P", "FP", "CITA", "NOTE", "ROW", "AUTH", "SOURCE"]);
  const paras = [];
  const walk = (el) => {
    for (const child of el.children) {
      if (keep.has(child.tagName)) {
        let text;
        if (child.tagName === "ROW") {
          text = [...child.children].map((c) => c.textContent.trim()).join(" | ");
        } else {
          text = child.textContent;
        }
        text = text.replace(/\s+/g, " ").trim();
        if (text) paras.push(text);
        if (child.tagName === "NOTE") continue;
      } else {
        walk(child);
      }
    }
  };
  walk(doc.documentElement);
  return paras;
}
