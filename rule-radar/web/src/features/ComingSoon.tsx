import type { ProposedResponse } from "@shared/types";
import { AlertTriangle, Clock, ExternalLink } from "lucide-react";
import { en } from "@/copy/en";
import type { AsyncState } from "@/lib/useAsync";
import { cn, daysBetween, fmtDate } from "@/lib/utils";
import { ErrorBox, Skeleton, StaleNote } from "./ui";

export function ComingSoon({ state }: { state: AsyncState<ProposedResponse> & { retry: () => void } }) {
  return (
    <section id="coming-soon" aria-labelledby="cs-h" className="glass rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="cs-h" className="text-h2 font-semibold">{en.cs.heading}</h2>
        <span className="text-caption text-muted-foreground">{en.cs.source}</span>
      </div>
      <p className="mt-1 text-caption text-muted-foreground">{en.disclaimer.proposedRule}</p>
      <p aria-live="polite" className="text-small text-muted-foreground">
        {state.status === "loading" ? <span className="sr-only">{en.cs.loading}</span>
          : state.status === "success" && state.data.items.length > 0 ? en.cs.count(state.data.items.length) : ""}
      </p>
      <div className="mt-3">
        {state.status === "idle" && <p className="text-small text-muted-foreground">{en.cs.idle}</p>}
        {state.status === "loading" && <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-28" /><Skeleton className="h-28" /></div>}
        {state.status === "error" && <ErrorBox title={en.cs.errorTitle} body={en.cs.errorBody} error={state.error} onRetry={state.retry} />}
        {state.status === "success" && state.data.items.length === 0 && (
          <div><p className="font-semibold">{en.cs.emptyTitle}</p><p className="text-small text-muted-foreground">{en.cs.emptyBody}</p></div>
        )}
        {state.status === "success" && state.data.items.length > 0 && (
          <>
            {state.data.meta.stale && <StaleNote fetchedAt={state.data.meta.fetchedAt} text={en.feed.stale} />}
            <ul className="grid gap-3 sm:grid-cols-2">
              {state.data.items.map((r) => {
                const n = Math.max(0, daysBetween(state.data.asOf, r.commentsCloseOn));
                const urgent = n <= 7;
                const badge = en.cs.daysLeft(n);
                const Icon = urgent ? AlertTriangle : Clock;
                return (
                  <li key={r.documentNumber} className="surface-card rounded-xl border border-border p-4">
                    <span aria-label={en.cs.badgeSr(badge, fmtDate(r.commentsCloseOn))}
                      className={cn("inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-caption font-semibold",
                        urgent ? "border-warning-border bg-warning-bg text-warning" : "border-border")}>
                      <Icon aria-hidden className="size-3.5" />{badge}
                    </span>
                    <h3 className="mt-2 font-semibold">
                      {r.url ? <a className="hover:underline" href={r.url} target="_blank" rel="noreferrer">{r.title}</a> : r.title}
                    </h3>
                    {r.agencyName && <p className="text-small text-muted-foreground">{r.agencyName}</p>}
                    {r.abstract && <p className="mt-2 line-clamp-3 text-small">{r.abstract}</p>}
                    <p className="mt-2 text-caption text-muted-foreground">{en.cs.published(fmtDate(r.publicationDate))} · {en.cs.closes(fmtDate(r.commentsCloseOn))}</p>
                    {r.url && (
                      <a className="mt-2 inline-flex items-center gap-1 text-small font-medium underline" href={r.url} target="_blank" rel="noreferrer">
                        {en.cs.link}<ExternalLink aria-hidden className="size-3" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
