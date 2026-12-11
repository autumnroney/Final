import { diffParagraphs, xmlToParagraphs } from "./diff.js";

// ---------- Topics (presets) ----------
// eCFR and Federal Register agency slugs were checked against each API's agency list.
const PRESETS = [
  { id: "tips", label: "Restaurants & tipped workers", query: "tips",
    agencies: ["internal-revenue-service", "wage-and-hour-division"] },
  { id: "food", label: "Food safety & labels", query: "food allergen",
    agencies: ["food-and-drug-administration"] },
  { id: "drones", label: "Drones", query: "unmanned aircraft",
    agencies: ["federal-aviation-administration"] },
  { id: "cu", label: "Credit unions", query: "credit union",
    agencies: ["national-credit-union-administration"] },
  { id: "invest", label: "Investing & advisers", query: "investment adviser",
    agencies: ["securities-and-exchange-commission"] },
  { id: "consumer", label: "Consumer credit", query: "credit card",
    agencies: ["consumer-financial-protection-bureau"] },
];
const AGENCY_NAMES = {
  "internal-revenue-service": "IRS",
  "wage-and-hour-division": "Wage and Hour Division (DOL)",
  "food-and-drug-administration": "FDA",
  "federal-aviation-administration": "FAA",
  "national-credit-union-administration": "NCUA",
  "securities-and-exchange-commission": "SEC",
  "consumer-financial-protection-bureau": "CFPB",
};

const CHANGE_LABELS = {
  effective: "Text changed",
  cross_reference: "Cross-reference",
  effective_cross_reference: "Changed + cross-ref",
  initial: "New",
};

// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("en-US",
  { year: "numeric", month: "short", day: "numeric" }) : "";
const daysUntil = (d) => Math.ceil((new Date(d + "T23:59:59") - new Date()) / 86400000);

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res.json();
}
async function getText(url) {
  const res = await fetch(url);
  if (res.status === 404) return "";
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res.text();
}

let summariesOn = false;
let activePreset = null;
let feedItems = [];
let detailToken = 0;

// ---------- Setup ----------
function init() {
  const yearAgo = new Date(); yearAgo.setFullYear(yearAgo.getFullYear() - 1);
  $("since").value = yearAgo.toISOString().slice(0, 10);
  $("since").max = today();

  const sel = $("agency");
  for (const [slug, name] of Object.entries(AGENCY_NAMES)) {
    sel.insertAdjacentHTML("beforeend", `<option value="${slug}">${esc(name)}</option>`);
  }

  $("presets").innerHTML = PRESETS.map((p) =>
    `<button type="button" class="chip" data-id="${p.id}" aria-pressed="false">${esc(p.label)}</button>`).join("");
  $("presets").addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (btn) choosePreset(PRESETS.find((p) => p.id === btn.dataset.id));
  });

  $("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const agency = $("agency").value;
    const custom = activePreset && activePreset.query === $("query").value.trim()
      && (activePreset.agencies.length > 1 ? agency === "" : agency === activePreset.agencies[0]);
    if (!custom) setActiveChip(null);
    runSearch({
      query: $("query").value.trim(),
      agencies: agency ? [agency] : (custom ? activePreset.agencies : []),
    });
  });

  $("feed").addEventListener("click", (e) => {
    const card = e.target.closest(".item");
    if (card) openItem(feedItems[Number(card.dataset.idx)], card);
  });

  getJSON("/api/config").then((c) => { summariesOn = c.summaries; }).catch(() => {});
}

function setActiveChip(id) {
  activePreset = id ? PRESETS.find((p) => p.id === id) : null;
  for (const chip of document.querySelectorAll(".chip"))
    chip.setAttribute("aria-pressed", String(chip.dataset.id === id));
}

function choosePreset(p) {
  setActiveChip(p.id);
  $("query").value = p.query;
  $("agency").value = p.agencies.length === 1 ? p.agencies[0] : "";
  runSearch({ query: p.query, agencies: p.agencies });
}

// ---------- Feed: what changed ----------
async function runSearch({ query, agencies }) {
  if (!query) return;
  const params = new URLSearchParams({ query, per_page: "100", order: "newest_first" });
  if ($("since").value) params.set("last_modified_after", $("since").value);
  for (const a of agencies) params.append("agency_slugs[]", a);

  $("feed").innerHTML = `<p class="loading">Searching the eCFR…</p>`;
  $("feed-count").textContent = "";
  loadUpcoming(agencies);

  try {
    const data = await getJSON(`/api/ecfr/search/v1/results?${params}`);
    feedItems = groupResults(data.results || []);
    renderFeed(data.total_count || 0);
  } catch (err) {
    $("feed").innerHTML = `<p class="error">Couldn't load results (${esc(err.message)}). The eCFR may be busy; try again in a moment.</p>`;
  }
}

// The search API returns one row per version; collapse them to one card per section.
function groupResults(results) {
  const byKey = new Map();
  for (const r of results) {
    const h = r.hierarchy || {};
    const key = `${h.title}|${h.section || h.appendix || r.label}`;
    const cur = byKey.get(key);
    if (!cur) {
      byKey.set(key, { ...r, change_types: new Set(r.change_types || []) });
    } else {
      (r.change_types || []).forEach((t) => cur.change_types.add(t));
      if ((r.starts_on || "") > (cur.starts_on || "")) Object.assign(cur, { ...r, change_types: cur.change_types });
    }
  }
  return [...byKey.values()].sort((a, b) => (b.starts_on || "").localeCompare(a.starts_on || ""));
}

function renderFeed(total) {
  $("feed-count").textContent = feedItems.length
    ? `${feedItems.length} section${feedItems.length === 1 ? "" : "s"}${total > 100 ? " (newest 100 matches)" : ""}`
    : "";
  if (!feedItems.length) {
    $("feed").innerHTML = `<p class="empty">No changes found. Try an earlier "changed since" date or a broader search.</p>`;
    return;
  }
  $("feed").innerHTML = feedItems.map((r, i) => {
    const h = r.hierarchy || {}, hh = r.headings || {};
    const tags = [...r.change_types].map((t) =>
      `<span class="tag tag-${esc(t)}">${esc(CHANGE_LABELS[t] || t.replace(/_/g, " "))}</span>`).join("");
    const status = r.removed ? `<span class="tag tag-removed">Removed</span>` : "";
    return `
      <button type="button" class="item" data-idx="${i}">
        <span class="item-top">
          <span class="cite">${esc(h.title)} CFR ${esc(r.label)}</span>
          <span class="date">${r.starts_on ? "since " + esc(fmtDate(r.starts_on)) : ""}</span>
        </span>
        <span class="item-heading">${esc(r.heading || hh.part || "")}</span>
        <span class="item-agency">${esc(hh.chapter || "")}</span>
        <span class="tags">${status}${tags}</span>
      </button>`;
  }).join("");
}

// ---------- Detail: redline diff ----------
async function openItem(item, card) {
  for (const c of document.querySelectorAll(".item.selected")) c.classList.remove("selected");
  card.classList.add("selected");
  const token = ++detailToken;
  const h = item.hierarchy || {};
  const citation = `${h.title} CFR ${item.label}`;
  const head = `
    <h3 class="sec-title">${esc(citation)} <span class="sec-heading">${esc(item.heading || "")}</span></h3>
    <p class="muted">${esc((item.headings || {}).chapter || "")} ·
      <a href="${esc(item.url)}" target="_blank" rel="noopener">Read on ecfr.gov ↗</a></p>`;

  if (!h.section) {
    $("detail").innerHTML = head + `<p class="empty">Redlines work for numbered sections. This one is an ${esc(item.type || "appendix").toLowerCase()}; open it on ecfr.gov.</p>`;
    return;
  }
  $("detail").innerHTML = head + `<p class="loading">Loading version history…</p>`;

  let versions;
  try {
    const data = await getJSON(`/api/ecfr/versioner/v1/versions/title-${encodeURIComponent(h.title)}.json?section=${encodeURIComponent(h.section)}`);
    versions = (data.content_versions || [])
      .filter((v) => v.identifier === h.section)
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (err) {
    if (token === detailToken) $("detail").innerHTML = head + `<p class="error">Couldn't load versions (${esc(err.message)}).</p>`;
    return;
  }
  if (token !== detailToken) return;
  if (!versions.length) {
    $("detail").innerHTML = head + `<p class="empty">No version history is available for this section.</p>`;
    return;
  }

  const opts = (sel) => versions.map((v, i) =>
    `<option value="${i}" ${i === sel ? "selected" : ""}>${esc(fmtDate(v.date))}${v.removed ? " (removed)" : ""}${v.substantive ? "" : " (minor)"}</option>`).join("");
  const last = versions.length - 1;
  const fromIdx = last - 1; // -1 means "before this section existed"

  $("detail").innerHTML = head + `
    <div class="compare">
      <label class="field"><span>From</span>
        <select id="from-v"><option value="-1">Before it existed</option>${opts(fromIdx)}</select></label>
      <span class="arrow" aria-hidden="true">→</span>
      <label class="field"><span>To</span><select id="to-v">${opts(last)}</select></label>
      <span class="muted">${versions.length} version${versions.length === 1 ? "" : "s"} since 2017</span>
    </div>
    <div id="diff-area"></div>`;
  if (fromIdx === -1) $("from-v").value = "-1";

  const rerun = () => showDiff(item, citation, versions, Number($("from-v").value), Number($("to-v").value), token);
  $("from-v").addEventListener("change", rerun);
  $("to-v").addEventListener("change", rerun);
  rerun();
}

async function sectionParagraphs(h, version) {
  if (!version || version.removed) return [];
  const url = `/api/ecfr/versioner/v1/full/${version.date}/title-${encodeURIComponent(h.title)}.xml`
    + `?part=${encodeURIComponent(version.part || h.part)}&section=${encodeURIComponent(h.section)}`;
  return xmlToParagraphs(await getText(url));
}

async function showDiff(item, citation, versions, fromIdx, toIdx, token) {
  const area = $("diff-area");
  if (fromIdx >= toIdx) {
    area.innerHTML = `<p class="error">Pick a "From" date that is earlier than the "To" date.</p>`;
    return;
  }
  area.innerHTML = `<p class="loading">Comparing the two versions…</p>`;
  const h = item.hierarchy;
  let oldP, newP;
  try {
    [oldP, newP] = await Promise.all([
      fromIdx < 0 ? [] : sectionParagraphs(h, versions[fromIdx]),
      sectionParagraphs(h, versions[toIdx]),
    ]);
  } catch (err) {
    if (token === detailToken) area.innerHTML = `<p class="error">Couldn't load the text (${esc(err.message)}). The eCFR may be busy; try again.</p>`;
    return;
  }
  if (token !== detailToken) return;

  const { blocks, stats } = diffParagraphs(oldP, newP);
  const fromLabel = fromIdx < 0 ? "before it existed" : fmtDate(versions[fromIdx].date);
  const toLabel = fmtDate(versions[toIdx].date);
  const unchanged = stats.added === 0 && stats.removed === 0;

  const body = blocks.map((b) => {
    if (b.kind === "same") return `<p class="para same">${esc(b.text)}</p>`;
    if (b.kind === "added") return `<p class="para added"><ins>${esc(b.text)}</ins></p>`;
    if (b.kind === "removed") return `<p class="para removed"><del>${esc(b.text)}</del></p>`;
    return `<p class="para edited">${b.parts.map((p) =>
      p.t === "ins" ? `<ins>${esc(p.text)}</ins>` : p.t === "del" ? `<del>${esc(p.text)}</del>` : esc(p.text)).join("")}</p>`;
  }).join("");

  area.innerHTML = `
    <div class="stats">
      <span class="stat add">+${stats.added} words added</span>
      <span class="stat del">−${stats.removed} words removed</span>
      <span class="muted">${esc(fromLabel)} → ${esc(toLabel)}</span>
      <label class="toggle"><input type="checkbox" id="only-changes"> Show only changes</label>
    </div>
    ${unchanged ? `<p class="empty">The wording is identical on these two dates. The change was probably to a cross-reference or heading elsewhere; try earlier dates.</p>` : ""}
    <div class="summary-box" id="summary-box">${summariesOn && !unchanged
      ? `<button type="button" class="primary" id="summarize">Explain this change in plain English</button>`
      : !unchanged ? `<p class="muted small">Plain-English summaries are off. See the README to turn on Claude summaries.</p>` : ""}</div>
    <div class="redline" id="redline">${body || `<p class="empty">No text in either version.</p>`}</div>`;

  $("only-changes").addEventListener("change", (e) => $("redline").classList.toggle("only-changes", e.target.checked));
  const btn = $("summarize");
  if (btn) btn.addEventListener("click", () => summarize(btn, {
    citation, heading: item.heading,
    old_date: fromIdx < 0 ? null : versions[fromIdx].date, new_date: versions[toIdx].date,
    old: oldP.join("\n\n"), new: newP.join("\n\n"),
  }));
}

async function summarize(btn, payload) {
  btn.disabled = true;
  btn.textContent = "Asking Claude…";
  const box = $("summary-box");
  try {
    const res = await fetch("/api/summary", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || res.status);
    box.innerHTML = `<div class="summary"><strong>What this means</strong><p>${esc(data.summary).replace(/\n+/g, "</p><p>")}</p>
      <p class="muted small">AI summary of the text above. Not legal advice.</p></div>`;
  } catch (err) {
    box.innerHTML = `<p class="error">Summary failed: ${esc(err.message)}</p>`;
  }
}

// ---------- Coming soon: Federal Register proposed rules ----------
async function loadUpcoming(agencies) {
  const box = $("upcoming");
  if (!agencies.length) {
    box.innerHTML = `<p class="empty">Pick a topic or an agency to see its proposed rules.</p>`;
    return;
  }
  box.innerHTML = `<p class="loading">Checking the Federal Register…</p>`;
  const params = new URLSearchParams({ per_page: "50", order: "newest" });
  params.append("conditions[type][]", "PRORULE");
  params.append("conditions[comment_date][gte]", today());
  for (const a of agencies) params.append("conditions[agencies][]", a);
  for (const f of ["title", "abstract", "comments_close_on", "html_url", "publication_date", "agencies", "document_number"])
    params.append("fields[]", f);
  try {
    const data = await getJSON(`/api/fr/documents.json?${params}`);
    const open = (data.results || [])
      .filter((d) => d.comments_close_on && d.comments_close_on >= today())
      .sort((a, b) => a.comments_close_on.localeCompare(b.comments_close_on));
    if (!open.length) {
      box.innerHTML = `<p class="empty">No proposed rules from these agencies are open for comment right now.</p>`;
      return;
    }
    box.innerHTML = open.map((d) => {
      const left = daysUntil(d.comments_close_on);
      const agency = (d.agencies || []).map((a) => a.name).filter(Boolean).slice(-1)[0] || "";
      return `
        <article class="fr">
          <div class="countdown ${left <= 7 ? "soon" : ""}"><strong>${left}</strong><span>day${left === 1 ? "" : "s"} left</span></div>
          <div>
            <h3><a href="${esc(d.html_url)}" target="_blank" rel="noopener">${esc(d.title)}</a></h3>
            <p class="muted small">${esc(agency)} · published ${esc(fmtDate(d.publication_date))} · comments close ${esc(fmtDate(d.comments_close_on))}</p>
            ${d.abstract ? `<p class="abstract">${esc(d.abstract)}</p>` : ""}
          </div>
        </article>`;
    }).join("");
  } catch (err) {
    box.innerHTML = `<p class="error">Couldn't load proposed rules (${esc(err.message)}).</p>`;
  }
}

init();
