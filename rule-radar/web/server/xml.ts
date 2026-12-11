// server/xml.ts: eCFR section XML -> readable paragraphs (ADR 0006). NODE-ONLY.
// Port of xmlToParagraphs() from rule-radar/app/static/diff.js, with htmlparser2 instead of DOMParser:
//   - kept tags: HEAD, P, FP, CITA, NOTE, ROW, AUTH, SOURCE (case-sensitive, as eCFR uses upper case)
//   - kept element -> its full text content; ROW -> each child element's trimmed text joined with " | "
//   - collapse whitespace, trim, skip empty; never descend into a kept element
//   - any other element -> recurse into its children

import type { AnyNode } from "domhandler";
import { isTag } from "domhandler";
import { textContent } from "domutils";
import { parseDocument } from "htmlparser2";

const KEEP = new Set(["HEAD", "P", "FP", "CITA", "NOTE", "ROW", "AUTH", "SOURCE"]);

export class XmlParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "XmlParseError";
  }
}

const collapse = (s: string) => s.replace(/\s+/g, " ").trim();

export function sectionXmlToParagraphs(xml: string): string[] {
  if (!xml || !xml.trim()) return [];
  const doc = parseDocument(xml, { xmlMode: true, decodeEntities: true });

  // htmlparser2 never throws; detect "not XML at all" instead (e.g. an HTML error page with status 200).
  const roots = doc.children.filter(isTag);
  if (roots.length === 0) throw new XmlParseError("no XML element found");
  if (roots.some((r) => r.name.toLowerCase() === "html")) throw new XmlParseError("got HTML, not eCFR XML");

  const paras: string[] = [];
  const walk = (nodes: readonly AnyNode[]) => {
    for (const child of nodes) {
      if (!isTag(child)) continue;
      if (KEEP.has(child.name)) {
        const text = child.name === "ROW"
          ? child.children.filter(isTag).map((c) => textContent(c).trim()).join(" | ")
          : textContent(child);
        const clean = collapse(text);
        if (clean) paras.push(clean);
      } else {
        walk(child.children);
      }
    }
  };
  // The prototype walked the children of documentElement; walking from the document also covers a
  // root that is itself a kept tag. For eCFR output (root DIV8/DIV5/...) the result is identical.
  walk(doc.children);
  return paras;
}
