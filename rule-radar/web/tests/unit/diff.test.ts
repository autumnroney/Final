import { describe, expect, it } from "vitest";
import { diffParagraphs, similarity, tokenize, wordDiff } from "../../shared/diff";
import { sectionXmlToParagraphs } from "../../server/xml";
import { fx } from "../helpers";

const join = (parts: { t: string; text: string }[], keep: "old" | "new") =>
  parts.filter((p) => p.t === "same" || p.t === (keep === "old" ? "del" : "ins")).map((p) => p.text).join("");

describe("diffParagraphs", () => {
  it("shows $20,000 -> $25,000 as del/ins inside one edited paragraph", () => {
    const oldP = ["(b) Limitation. The deduction may not exceed $20,000."];
    const newP = ["(b) Limitation. The deduction may not exceed $25,000 for any taxable year."];
    const r = diffParagraphs(oldP, newP);
    expect(r.blocks).toHaveLength(1);
    const b = r.blocks[0];
    expect(b.kind).toBe("edited");
    if (b.kind !== "edited") throw new Error("unreachable");
    expect(b.parts.filter((p) => p.t === "del").map((p) => p.text).join("")).toContain("$20,000.");
    expect(b.parts.filter((p) => p.t === "ins").map((p) => p.text).join("")).toContain("$25,000");
    // Parts rebuild both texts exactly.
    expect(join(b.parts, "old")).toBe(oldP[0]);
    expect(join(b.parts, "new")).toBe(newP[0]);
    expect(r.stats.editedParas).toBe(1);
    expect(r.stats.removed).toBe(1);
    expect(r.stats.added).toBe(5); // "$25,000 for any taxable year."
  });

  it("matches the prototype on the old.xml -> new.xml fixture", () => {
    const r = diffParagraphs(sectionXmlToParagraphs(fx("old.xml")), sectionXmlToParagraphs(fx("new.xml")));
    const kinds = r.blocks.map((b) => b.kind);
    expect(kinds).toEqual(["edited", "same", "edited", "removed", "added"]);
    const ins = r.blocks.flatMap((b) => (b.kind === "edited" ? b.parts.filter((p) => p.t === "ins").map((p) => p.text) : b.kind === "added" ? [b.text] : []));
    const del = r.blocks.flatMap((b) => (b.kind === "edited" ? b.parts.filter((p) => p.t === "del").map((p) => p.text) : b.kind === "removed" ? [b.text] : []));
    expect(ins.join(" ")).toContain("$25,000");
    expect(ins.join(" ")).toContain("Reporting");
    expect(del.join(" ")).toContain("$20,000");
    expect(del.join(" ")).toContain("Reserved");
    expect(r.coarse).toBe(false);
  });

  it("a new section (no old text) is all added", () => {
    const r = diffParagraphs([], ["§ 1 Heading.", "(a) Some text here."]);
    expect(r.blocks).toEqual([
      { kind: "added", text: "§ 1 Heading." },
      { kind: "added", text: "(a) Some text here." },
    ]);
    expect(r.stats).toEqual({ added: 6, removed: 0, editedParas: 0 });
  });

  it("a removed section is all removed", () => {
    const r = diffParagraphs(["One two.", "Three."], []);
    expect(r.blocks.map((b) => b.kind)).toEqual(["removed", "removed"]);
    expect(r.stats).toEqual({ added: 0, removed: 3, editedParas: 0 });
  });

  it("identical text gives no changes", () => {
    const p = ["A paragraph.", "Another one."];
    const r = diffParagraphs(p, [...p]);
    expect(r.blocks.every((b) => b.kind === "same")).toBe(true);
    expect(r.stats).toEqual({ added: 0, removed: 0, editedParas: 0 });
    expect(r.coarse).toBe(false);
  });

  it("dissimilar replacement becomes removed + added, not edited", () => {
    const r = diffParagraphs(["Alpha beta gamma delta."], ["Completely unrelated wording here."]);
    expect(r.blocks.map((b) => b.kind)).toEqual(["removed", "added"]);
  });

  it("inserted paragraph in the middle is a single added block", () => {
    const r = diffParagraphs(["A.", "C."], ["A.", "B new.", "C."]);
    expect(r.blocks).toEqual([
      { kind: "same", text: "A." },
      { kind: "added", text: "B new." },
      { kind: "same", text: "C." },
    ]);
  });

  it("word-level 4M-cell guard falls back to whole del + ins and sets coarse", () => {
    // ~2,100 words each side -> ~4,200 tokens each -> > 4M cells; similar enough to pair.
    const words = Array.from({ length: 2100 }, (_, i) => `w${i}`);
    const oldText = words.join(" ");
    const newText = [...words.slice(0, 2099), "changed"].join(" ");
    expect(tokenize(oldText).length * tokenize(newText).length).toBeGreaterThan(4_000_000);
    const wd = wordDiff(oldText, newText);
    expect(wd.coarse).toBe(true);
    expect(wd.parts).toEqual([{ t: "del", text: oldText }, { t: "ins", text: newText }]);
    const r = diffParagraphs([oldText], [newText]);
    expect(r.coarse).toBe(true);
    expect(r.blocks[0].kind).toBe("edited");
  });

  it("paragraph-level 4M-cell guard lists old as removed and new as added", () => {
    const oldP = Array.from({ length: 2001 }, (_, i) => `old ${i}`);
    const newP = Array.from({ length: 2001 }, (_, i) => `new ${i}`);
    const r = diffParagraphs(oldP, newP);
    expect(r.coarse).toBe(true);
    expect(r.blocks).toHaveLength(4002);
    expect(r.blocks[0]).toEqual({ kind: "removed", text: "old 0" });
    expect(r.blocks[2001]).toEqual({ kind: "added", text: "new 0" });
    expect(r.stats).toEqual({ added: 4002, removed: 4002, editedParas: 0 });
  });
});

describe("similarity", () => {
  it("is 1 for identical, 0 for disjoint", () => {
    expect(similarity("a b c", "a b c")).toBe(1);
    expect(similarity("a b", "c d")).toBe(0);
  });
});
