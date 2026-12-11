---
name: cfr-structure-and-citation
description: "Explains how the Code of Federal Regulations is organized (titles, chapters, subchapters, parts, subparts, sections, appendices) and how to cite it correctly in Rule Radar's UI and documents. Use when writing or checking any CFR reference."
---

# CFR structure and citation

## Hierarchy
Title (50 subject areas, e.g. 26 = Internal Revenue) → Chapter (usually one agency, Roman numerals) → Subchapter → Part (a topic, e.g. Part 1) → Subpart → Section (§ 1.224-1) and Appendices ("Appendix B to Part 701"). Not every level is used in every title; "subject groups" sometimes sit between part and section.

## Citation style for Rule Radar
- Section: **26 CFR § 1.224-1** (title, "CFR", section symbol, section number). In running text "26 CFR 1.224-1" is also acceptable; pick one style and use it everywhere (default: with §).
- Part: **26 CFR part 1**. Appendix: **12 CFR part 701, appendix B**.
- Point in time: "26 CFR § 1.224-1 (as of June 12, 2026)".
- Federal Register documents: "91 FR 12345" (volume FR page) plus the document number when shown.

## Section numbers
The digits before the dot are the part (1.224-1 → part 1). Some titles use letters or dashes; always take part and section from the API's `hierarchy`, never by guessing.

## Checks
- Title + section match the eCFR URL (`/current/title-26/section-1.224-1`).
- Headings match the API's `heading` exactly.
- Each displayed citation links to the official eCFR page.

## Note
The eCFR is a continuously updated online version of the CFR; it is authoritative for current text but is not the official legal edition. Say so in disclaimers (see `legal-disclaimer-guardrails`).
