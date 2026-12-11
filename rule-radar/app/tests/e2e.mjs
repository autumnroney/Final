// End-to-end check of the Rule Radar UI with recorded API responses.
// Usage: start `python3 server.py 8765` in rule-radar/app, then `node tests/e2e.mjs`.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { readFileSync } from "node:fs";

const fx = (f) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");
const BASE = process.env.BASE || "http://localhost:8765";
const seen = [];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

await page.route("**/api/ecfr/**", (route) => {
  const url = route.request().url();
  seen.push(url);
  if (url.includes("/search/v1/results")) return route.fulfill({ contentType: "application/json", body: fx("search.json") });
  if (url.includes("/versions/")) return route.fulfill({ contentType: "application/json", body: fx("versions.json") });
  if (url.includes("/full/2026-04-13/")) return route.fulfill({ contentType: "text/xml", body: fx("old.xml") });
  if (url.includes("/full/2026-06-12/")) return route.fulfill({ contentType: "text/xml", body: fx("new.xml") });
  return route.fulfill({ status: 404, body: "" });
});
await page.route("**/api/fr/**", (route) => {
  seen.push(route.request().url());
  route.fulfill({ contentType: "application/json", body: fx("fr.json") });
});
await page.route("**/api/summary", (route) => route.fulfill({
  contentType: "application/json",
  body: JSON.stringify({ summary: "The cap went from $20,000 to $25,000 and a reporting rule was added." }),
}));
await page.route("**/api/config", (route) => route.fulfill({ contentType: "application/json", body: '{"summaries":true}' }));

await page.goto(BASE);
await page.getByRole("button", { name: "Restaurants & tipped workers" }).click();
await page.locator(".item").first().waitFor();

const check = (cond, msg) => { if (!cond) { console.error("FAIL:", msg); process.exitCode = 1; } else console.log("ok  -", msg); };

const searchUrl = seen.find((u) => u.includes("/search/v1/results"));
check(searchUrl && searchUrl.includes("agency_slugs%5B%5D=internal-revenue-service") && searchUrl.includes("last_modified_after="), "search sends agency + date filters");
check(await page.locator(".item").count() === 2, "versions grouped into one card per section (2 cards)");
check((await page.locator("#upcoming .fr").count()) === 1, "closed comment periods filtered out");

await page.locator(".item", { hasText: "1.224-1" }).click();
await page.locator(".redline").waitFor();
const ins = await page.locator(".redline ins").allTextContents();
const del = await page.locator(".redline del").allTextContents();
check(ins.join(" ").includes("$25,000") && del.join(" ").includes("$20,000"), "word diff shows $20,000 → $25,000");
check(ins.join(" ").includes("Reporting"), "added paragraph shown");
check(del.join(" ").includes("Reserved"), "removed paragraph shown");
check(/\+\d+ words added/.test(await page.locator(".stat.add").textContent()), "stats rendered");
await page.screenshot({ path: process.env.SHOT || "rule-radar-test.png", fullPage: true });

await page.getByRole("button", { name: /Explain this change/ }).click();
await page.locator(".summary").waitFor();
check((await page.locator(".summary").textContent()).includes("$25,000"), "summary displayed");

await page.locator("#only-changes").check();
check(await page.locator(".para.same").first().isHidden(), "show-only-changes hides unchanged text");

await page.locator(".item", { hasText: "Appendix B" }).click();
check((await page.locator("#detail").textContent()).includes("open it on ecfr.gov"), "appendix handled gracefully");

check(errors.length === 0, "no page errors " + errors.join("; "));
await browser.close();
