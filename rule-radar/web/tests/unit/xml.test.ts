import { describe, expect, it } from "vitest";
import { sectionXmlToParagraphs, XmlParseError } from "../../server/xml";
import { fx } from "../helpers";

describe("sectionXmlToParagraphs", () => {
  it("extracts the contract's expected paragraphs from new.xml", () => {
    expect(sectionXmlToParagraphs(fx("new.xml"))).toEqual([
      "§ 1.224-1 Qualified tips.",
      "(a) In general. An individual is allowed a deduction for qualified tips received during the taxable year.",
      "(b) Limitation. The deduction may not exceed $25,000 for any taxable year.",
      "(d) Reporting. Qualified tips must be reported on Form W-2 or Form 1099.",
    ]);
  });

  it("extracts old.xml", () => {
    expect(sectionXmlToParagraphs(fx("old.xml"))).toEqual([
      "§ 1.224-1 xxx",
      "(a) In general. An individual is allowed a deduction for qualified tips received during the taxable year.",
      "(b) Limitation. The deduction may not exceed $20,000.",
      "(c) Reserved.",
    ]);
  });

  it("handles entities, whitespace, tables, notes, nested FP and empty P", () => {
    expect(sectionXmlToParagraphs(fx("synthetic-section-table.xml"))).toEqual([
      "§ 1.999-1 Example & table.",
      "(a) General. Text with line breaks and § entity.",
      "2026 | $25,000",
      "2027 | $26,000",
      "Note:Inner paragraph in a note.", // NOTE kept whole (inner P not repeated); adjacent tags join with no space, as in the prototype
      "Flush paragraph inside an extract.",
      "[T.D. 9999, 91 FR 12345, June 12, 2026]",
    ]);
  });

  it("returns [] for an empty body", () => {
    expect(sectionXmlToParagraphs("")).toEqual([]);
    expect(sectionXmlToParagraphs("   \n")).toEqual([]);
  });

  it("returns [] for a section with no kept tags", () => {
    expect(sectionXmlToParagraphs('<DIV8 N="1" TYPE="SECTION"></DIV8>')).toEqual([]);
  });

  it("throws XmlParseError for non-XML or HTML bodies", () => {
    expect(() => sectionXmlToParagraphs("just some text")).toThrow(XmlParseError);
    expect(() => sectionXmlToParagraphs("<html><body><p>Service unavailable</p></body></html>")).toThrow(XmlParseError);
  });
});
