import { useEffect, useState, type FormEvent } from "react";
import type { Change } from "@shared/types";
import { PRESETS, findPreset } from "@shared/presets";
import { todayISO } from "@shared/dates";
import { Radar, Search, Swords } from "lucide-react";
import { en } from "@/copy/en";
import { getConfig, getProposed, search } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";
import { useUrlState } from "@/lib/url";
import { cn } from "@/lib/utils";
import { Feed, MIN_SINCE } from "@/features/Feed";
import { Redline, type RedlineTarget } from "@/features/Redline";
import { ComingSoon } from "@/features/ComingSoon";
import { Button } from "@/features/ui";
import { WarRoom } from "@/features/WarRoom";

const minusYears = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-");
  const out = `${Number(y) - n}-${m}-${m === "02" && d === "29" ? "28" : d}`;
  return out < MIN_SINCE ? MIN_SINCE : out;
};

export default function App() {
  const [url, setUrl] = useUrlState();
  const today = todayISO();
  const since = url.since || minusYears(today, 1);
  const preset = findPreset(url.topic);
  const q = url.q || preset?.query || "";
  const agencies = url.agency ? [url.agency] : preset?.ecfrAgencies ?? [];
  const frAgencies = url.agency ? [url.agency] : preset?.frAgencies ?? [];

  const config = useAsync("config", (s) => getConfig(s));
  const feed = useAsync(q ? JSON.stringify([q, since, agencies]) : null, (s) => search({ q, since, agencies }, s));
  const proposed = useAsync(frAgencies.length ? frAgencies.join(",") : null, (s) => getProposed(frAgencies, s));

  const [qDraft, setQDraft] = useState(url.q);
  useEffect(() => setQDraft(url.q), [url.q]);

  // Selected section: "title:section" in URL; enrich with the card's data when available.
  const [title, sec] = url.section ? [Number(url.section.split(":")[0]), url.section.slice(url.section.indexOf(":") + 1)] : [0, ""];
  const card = feed.data?.items.find((c) => c.title === title && (c.section ?? c.appendix ?? c.label) === sec);
  const target: RedlineTarget | null = url.section && title
    ? card ? { title, section: sec, heading: card.heading, label: card.label, type: card.type, canRedline: card.canRedline, url: card.url }
      : { title, section: sec, canRedline: true }
    : null;

  const select = (c: Change) => setUrl({ section: `${c.title}:${c.section ?? c.appendix ?? c.label}`, from: "", to: "" });
  const closeSheet = () => setUrl({ section: "", from: "", to: "" });

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && window.innerWidth < 1024) closeSheet(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const warroom = url.tab === "warroom";
  // Remember where the owner was, so a War Room message can say which page they meant.
  useEffect(() => { if (!warroom) sessionStorage.setItem("rr.lastAppUrl", window.location.pathname + window.location.search); });

  const onSearch = (e: FormEvent) => { e.preventDefault(); setUrl({ q: qDraft.trim(), topic: qDraft.trim() ? "" : url.topic, section: "" }); };

  return (
    <div className="relative min-h-dvh">
      <div className="app-backdrop" aria-hidden="true" />
      <a href="#feed" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:p-2">{en.app.skipLink}</a>
      <div className="relative mx-auto max-w-content px-4 py-6 sm:px-6">
        <nav aria-label="Pages" className="mb-4 flex justify-end">
          <div className="glass inline-flex gap-1 rounded-full p-1">
            {([["", "Rule Radar", Radar], ["warroom", "War Room", Swords]] as const).map(([id, label, Icon]) => (
              <button key={id || "app"} type="button" aria-current={url.tab === id ? "page" : undefined}
                onClick={() => setUrl({ tab: id })}
                className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-small font-medium focus-visible:outline-2 focus-visible:outline-ring",
                  url.tab === id ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
                <Icon aria-hidden className="size-4" />{label}
              </button>
            ))}
          </div>
        </nav>
        {warroom ? (
          <main id="feed"><WarRoom enabled={config.status === "success" ? config.data.warroom === true : null} /></main>
        ) : (<>
        <header className="glass rounded-2xl p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <Radar aria-hidden className="size-8 text-primary" />
            <div>
              <h1 className="text-h1 font-semibold">{en.app.title}</h1>
              <p className="text-small text-muted-foreground">{en.app.tagline}</p>
            </div>
          </div>
          <nav aria-labelledby="topics-h" className="mt-4">
            <h2 id="topics-h" className="text-small font-semibold">{en.topics.heading}</h2>
            <div role="group" aria-label={en.topics.groupLabel} className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((p) => {
                const on = p.id === url.topic && !url.q;
                return (
                  <button key={p.id} type="button" aria-pressed={on} title={p.why}
                    onClick={() => setUrl({ topic: on ? "" : p.id, q: "", agency: "", section: "", from: "", to: "" })}
                    className={cn("min-h-11 rounded-full border px-4 text-small font-medium transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background/60 hover:bg-muted")}>
                    {p.label}
                  </button>
                );
              })}
            </div>
            {preset && !url.q && <p className="mt-2 text-caption text-muted-foreground">{en.topics.about(preset.why)}</p>}
          </nav>
          <form onSubmit={onSearch} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="flex min-w-48 flex-1 flex-col text-caption font-medium">{en.search.label}
              <input type="search" value={qDraft} onChange={(e) => setQDraft(e.target.value)} placeholder={en.search.placeholder}
                className="mt-1 min-h-11 rounded-lg border border-input bg-background px-3 text-small" />
            </label>
            <label className="flex flex-col text-caption font-medium">{en.search.sinceLabel}
              <input type="date" value={since} min={MIN_SINCE} max={today}
                onChange={(e) => e.target.value && setUrl({ since: e.target.value }, true)}
                className="mt-1 min-h-11 rounded-lg border border-input bg-background px-3 text-small" />
            </label>
            <Button type="submit"><Search aria-hidden className="size-4" />{en.search.submit}</Button>
          </form>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="space-y-6">
            <Feed state={feed} since={since} selectedId={card?.id ?? ""} onSelect={select}
              onLookBack={() => setUrl({ since: minusYears(since, 1) })} />
            <ComingSoon state={proposed} />
          </div>
          {/* Desktop: sticky right panel. Phone: bottom sheet when a section is selected. */}
          <div className={cn(target ? "fixed inset-x-0 bottom-0 z-40 max-h-[85dvh] overflow-auto lg:overflow-visible" : "hidden",
            "lg:sticky lg:top-6 lg:z-auto lg:block lg:max-h-[calc(100dvh-3rem)] lg:self-start")}>
            <Redline target={target} from={url.from} to={url.to} only={url.only === "1"}
              summaries={config.status === "success" && config.data.summaries === true}
              onChange={(p) => setUrl(p, true)} onClose={closeSheet} />
          </div>
          {target && <div aria-hidden onClick={closeSheet} className="fixed inset-0 z-30 bg-scrim lg:hidden" />}
        </main>
        </>)}

        <footer className="mt-8 pb-6 text-center text-caption text-muted-foreground">
          <p className="font-medium text-foreground">{en.disclaimer.footer}</p>
          <p className="mt-1">Data from the <a className="underline" href="https://www.ecfr.gov">eCFR</a> and the <a className="underline" href="https://www.federalregister.gov">Federal Register</a>.</p>
        </footer>
      </div>
    </div>
  );
}
