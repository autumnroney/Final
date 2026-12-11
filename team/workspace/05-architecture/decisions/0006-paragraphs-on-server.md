# 0006: eCFR section XML is turned into paragraphs on the server (htmlparser2)
Date: 2026-12-11 · Status: accepted

## Context
`/api/section` could return raw eCFR XML (the prototype did, then used the browser's `DOMParser`) or extracted paragraphs. Node functions have no `DOMParser`. The summary function also needs paragraphs, server-side.

## Decision
- `/api/section` returns `{ paragraphs: string[] }`; the browser never parses XML.
- `server/xml.ts` ports the prototype's `xmlToParagraphs` rules exactly (kept tags `HEAD, P, FP, CITA, NOTE, ROW, AUTH, SOURCE`; `ROW` cells joined with `" | "`; whitespace collapsed; no descent into kept tags) using `htmlparser2` `parseDocument(xml, { xmlMode: true, decodeEntities: true })` and its `domutils` text helpers.
- Blobs caches the paragraphs, not the XML.

## Alternatives
- **Return XML, parse in browser:** larger responses, XML handling in UI code, and the summary function would still need a server parser.
- **Regex tag stripping:** brittle with nested markup and entities.
- **fast-xml-parser:** good, but mixed content (`<P>(a) <I>In general.</I> ...</P>`) is awkward to walk; htmlparser2 gives a DOM-like tree that maps 1:1 to the prototype code.
- **linkedom / jsdom:** heavier than needed.

## Consequences
- Easy: smaller responses, one parser used by both `/api/section` and `/api/summary`, unit-testable against `old.xml`/`new.xml`.
- Harder: one server dependency (htmlparser2, MIT; Remy/Quinn confirm license and version in the inventory).
- Follow-ups: if the UI later needs structure (paragraph levels, italics), change `paragraphs` to richer objects in a new contract version.
