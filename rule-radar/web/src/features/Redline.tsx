import { useMemo, useState } from "react";
import type { DiffBlock, SectionResponse, VersionsResponse } from "@shared/types";
import { diffParagraphs } from "@shared/diff";
import { Check, Copy, ExternalLink, Sparkles, X } from "lucide-react";
import { en } from "@/copy/en";
import { getSection, getVersions, postSummary } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";
import { fmtDate } from "@/lib/utils";
import { Badge, Button, ErrorBox, Skeleton } from "./ui";

export interface RedlineTarget { title: number; section: string; heading?: string; label?: string; type?: string; canRedline: boolean; url?: string }

export function Redline(props: {
  target: RedlineTarget | null;
  from: string; to: string; only: boolean;
  summaries: boolean;
  onChange: (p: { from?: string; to?: string; only?: string }) => void;
  onClose: () => void;
}) {
  const { target } = props;
  return (
    <section aria-labelledby="redline-h" className="glass-strong flex max-h-full flex-col rounded-2xl p-4 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <h2 id="redline-h" className="text-h2 font-semibold">{target ? (target.heading || en.redline.heading) : en.redline.heading}</h2>
        {target && (
          <Button variant="ghost" className="lg:hidden" aria-label={en.redline.back} onClick={props.onClose}>
            <X aria-hidden className="size-4" />
          </Button>
        )}
      </div>
      {!target ? (
        <div className="py-8 text-center">
          <p className="font-semibold">{en.redline.idleTitle}</p>
          <p className="redline mt-2 text-small text-muted-foreground">
            Removed words show in red with a <del>line through them</del>. Added words show in green, <ins>underlined</ins>.
          </p>
        </div>
      ) : target.canRedline ? (
        <RedlineBody key={`${target.title}:${target.section}`} {...props} target={target} />
      ) : (
        <p className="mt-4 text-small">
          {en.redline.appendix}{" "}
          {target.url && <a className="underline" href={target.url} target="_blank" rel="noreferrer">ecfr.gov ↗</a>}
        </p>
      )}
    </section>
  );
}

function RedlineBody({ target, from, to, only, summaries, onChange }: Parameters<typeof Redline>[0] & { target: RedlineTarget }) {
  const versions = useAsync<VersionsResponse>(`${target.title}:${target.section}`, (s) => getVersions(target.title, target.section, s));
  const vs = versions.status === "success" ? versions.data.versions : [];
  const dates = [...new Set(vs.map((v) => v.date))];
  const toDate = to && dates.includes(to) ? to : dates.at(-1) ?? "";
  const fromDate = from === "none" ? "" : from && dates.includes(from) ? from : dates.length >= 2 ? dates.at(-2)! : "";
  const part = vs.find((v) => v.date === toDate)?.part ?? vs.at(-1)?.part ?? "";
  const citation = en.card.citation(target.title, target.label || `§ ${target.section}`);
  const officialUrl = `https://www.ecfr.gov/current/title-${target.title}/section-${target.section}`;

  const textKey = toDate && part ? `${target.title}|${part}|${target.section}|${fromDate}|${toDate}` : null;
  const texts = useAsync<[SectionResponse | null, SectionResponse]>(textKey, (s) =>
    Promise.all([
      fromDate ? getSection(target.title, part, target.section, fromDate, s) : Promise.resolve(null),
      getSection(target.title, part, target.section, toDate, s),
    ]));
  const diff = useMemo(() => {
    if (texts.status !== "success") return null;
    const [a, b] = texts.data;
    return diffParagraphs(a?.paragraphs ?? [], b.paragraphs);
  }, [texts.status, texts.data]);

  if (versions.status === "loading" || versions.status === "idle")
    return <div className="mt-4 space-y-3"><span className="sr-only" aria-live="polite">{en.redline.loadingVersions}</span><Skeleton className="h-10" /><Skeleton className="h-40" /></div>;
  if (versions.status === "error")
    return <div className="mt-4"><ErrorBox title={en.redline.errorTitle} body={en.redline.errorVersions} error={versions.error} onRetry={versions.retry} /></div>;
  if (dates.length === 0)
    return <p className="mt-4 text-small">{en.redline.noVersions} <a className="underline" href={officialUrl} target="_blank" rel="noreferrer">ecfr.gov ↗</a></p>;

  const label = (d: string) => {
    const v = vs.find((x) => x.date === d);
    return `${fmtDate(d)}${v && !v.substantive ? ` ${en.redline.minor}` : ""}${v?.removed ? ` ${en.redline.removedSuffix}` : ""}`;
  };
  const fromLabel = fromDate ? fmtDate(fromDate) : en.redline.beforeExisted.toLowerCase();

  return (
    <div className="mt-3 flex min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-small text-muted-foreground">{citation}</span>
        <CopyButton text={citation} />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-caption font-medium">{en.redline.from}
          <select className="mt-1 min-h-11 rounded-lg border border-input bg-background px-2 text-small" value={fromDate || "none"}
            onChange={(e) => onChange({ from: e.target.value })}>
            <option value="none">{en.redline.beforeExisted}</option>
            {dates.filter((d) => d < toDate).map((d) => <option key={d} value={d}>{label(d)}</option>)}
          </select>
        </label>
        <label className="flex flex-col text-caption font-medium">{en.redline.to}
          <select className="mt-1 min-h-11 rounded-lg border border-input bg-background px-2 text-small" value={toDate}
            onChange={(e) => onChange({ to: e.target.value })}>
            {dates.filter((d) => !fromDate || d > fromDate).map((d) => <option key={d} value={d}>{label(d)}</option>)}
          </select>
        </label>
        <span className="pb-3 text-caption text-muted-foreground">{en.redline.versionsCount(dates.length)}</span>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-small">
        <button type="button" role="switch" aria-checked={only} onClick={() => onChange({ only: only ? "" : "1" })}
          className="relative h-6 w-10 rounded-full border border-border bg-muted transition-colors aria-checked:bg-primary focus-visible:outline-2 focus-visible:outline-ring">
          <span aria-hidden className={`absolute top-0.5 size-4.5 rounded-full bg-background shadow transition-transform ${only ? "translate-x-4.5" : "translate-x-0.5"}`} />
        </button>
        {en.redline.toggle}
      </label>

      {texts.status === "loading" && <div className="space-y-2"><span className="sr-only" aria-live="polite">{en.redline.loadingText}</span><Skeleton className="h-6 w-1/2" /><Skeleton className="h-40" /></div>}
      {texts.status === "error" && <ErrorBox title={en.redline.errorTitle} body={en.redline.errorText} error={texts.error} onRetry={texts.retry} />}
      {diff && (
        <>
          <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-lg bg-reading/90 py-1">
            <Badge className="border-added-border bg-added-bg text-added tabular">{en.redline.statsAdded(diff.stats.added)}</Badge>
            <Badge className="border-removed-border bg-removed-bg text-removed tabular">{en.redline.statsRemoved(diff.stats.removed)}</Badge>
            <span className="text-caption text-muted-foreground">{fromLabel} → {fmtDate(toDate)}</span>
            <span className="sr-only" aria-live="polite">{en.redline.statsSr(diff.stats.added, diff.stats.removed, fromLabel, fmtDate(toDate))}</span>
          </div>
          <div className="reading-surface redline min-h-0 overflow-auto rounded-xl p-4 font-serif text-reading">
            {diff.blocks.every((b) => b.kind === "same") ? <p>{en.redline.identical}</p> : <Blocks blocks={diff.blocks} only={only} />}
          </div>
        </>
      )}

      <div className="text-caption text-muted-foreground">
        <a className="inline-flex items-center gap-1 font-medium text-foreground underline" href={officialUrl} target="_blank" rel="noreferrer">
          {en.redline.officialLink(citation)}<ExternalLink aria-hidden className="size-3" />
        </a>
        <p className="mt-1">{en.disclaimer.redline}</p>
      </div>

      {summaries && diff && (
        <Summary key={textKey} req={{ title: target.title, part, section: target.section, fromDate: fromDate || null, toDate }} />
      )}
    </div>
  );
}

function Blocks({ blocks, only }: { blocks: DiffBlock[]; only: boolean }) {
  const out: React.ReactNode[] = [];
  let hidden = 0;
  const flush = (k: number) => { if (hidden) { out.push(<p key={`h${k}`} className="text-caption italic text-muted-foreground">{en.redline.collapsed(hidden)}</p>); hidden = 0; } };
  blocks.forEach((b, i) => {
    if (b.kind === "same") { if (only) { hidden++; return; } out.push(<p key={i}>{b.text}</p>); return; }
    flush(i);
    if (b.kind === "added") out.push(<p key={i} className="change-marker" data-kind="added"><span className="sr-only">{en.redline.srAdded}</span><ins>{b.text}</ins></p>);
    else if (b.kind === "removed") out.push(<p key={i} className="change-marker" data-kind="removed"><span className="sr-only">{en.redline.srRemoved}</span><del>{b.text}</del></p>);
    else out.push(<p key={i}>{b.parts.map((p, j) => p.t === "ins" ? <ins key={j}>{p.text}</ins> : p.t === "del" ? <del key={j}>{p.text}</del> : <span key={j}>{p.text}</span>)}</p>);
  });
  flush(blocks.length);
  return <div className="space-y-3">{out}</div>;
}

function CopyButton({ text }: { text: string }) {
  const [st, setSt] = useState<"idle" | "done" | "error">("idle");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setSt("done"); setTimeout(() => setSt("idle"), 2000); }
    catch { setSt("error"); setTimeout(() => setSt("idle"), 4000); }
  };
  return (
    <>
      <Button variant="outline" className="min-h-9 px-3" onClick={copy}>
        {st === "done" ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
        {st === "done" ? en.copy.done : en.copy.label}
      </Button>
      <span className="sr-only" aria-live="polite">{st === "done" ? en.copy.done : st === "error" ? en.copy.error : ""}</span>
      {st === "error" && <span className="text-caption text-removed">{en.copy.error}</span>}
    </>
  );
}

function Summary({ req }: { req: Parameters<typeof postSummary>[0] }) {
  const [go, setGo] = useState(false);
  const s = useAsync(go ? JSON.stringify(req) : null, (sig) => postSummary(req, sig));
  if (!go) return <Button variant="outline" className="self-start" onClick={() => setGo(true)}><Sparkles aria-hidden className="size-4" />{en.summary.button}</Button>;
  return (
    <div className="surface-card rounded-xl border border-border p-4" aria-live="polite">
      <div className="flex items-center gap-2"><h3 className="text-h3 font-semibold">{en.summary.heading}</h3><Badge>{en.summary.badge}</Badge></div>
      {s.status === "loading" && <p className="mt-2 text-small text-muted-foreground">{en.summary.loading}</p>}
      {s.status === "error" && <div className="mt-2"><p className="text-small">{en.summary.error}</p><Button variant="outline" className="mt-2" onClick={s.retry}>{en.action.retry}</Button></div>}
      {s.status === "success" && s.data.summary.split("\n\n").map((p, i) => <p key={i} className="mt-2 text-small">{p}</p>)}
      <p className="mt-2 text-caption text-muted-foreground">{en.disclaimer.aiSummary}</p>
    </div>
  );
}
