import type { Change, SearchResponse } from "@shared/types";
import { AGENCY_NAMES } from "@shared/presets";
import { FileText } from "lucide-react";
import { en } from "@/copy/en";
import { cn, fmtDate } from "@/lib/utils";
import type { AsyncState } from "@/lib/useAsync";
import { Badge, Button, ErrorBox, Skeleton, StaleNote } from "./ui";

export const MIN_SINCE = "2017-01-03";

export function Feed(props: {
  state: AsyncState<SearchResponse> & { retry: () => void };
  since: string;
  selectedId: string;
  onSelect: (c: Change) => void;
  onLookBack: () => void;
}) {
  const { state, since, selectedId, onSelect, onLookBack } = props;
  const data = state.data;
  return (
    <section aria-labelledby="feed-h" id="feed" className="glass rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="feed-h" className="text-h2 font-semibold">{en.feed.heading}</h2>
        <span className="text-caption text-muted-foreground">{en.feed.source}</span>
      </div>
      <p aria-live="polite" className="mt-1 text-small text-muted-foreground">
        {state.status === "loading" ? <span className="sr-only">{en.feed.loading}</span>
          : state.status === "success" && data.items.length > 0 ? en.feed.count(data.items.length, fmtDate(since)) : ""}
      </p>

      <div className="mt-4 space-y-3">
        {state.status === "idle" && (
          <div className="py-8 text-center">
            <FileText aria-hidden className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-2 font-semibold">{en.feed.idleTitle}</p>
            <p className="mt-1 text-small text-muted-foreground">{en.feed.idleBody}</p>
          </div>
        )}
        {state.status === "loading" && !data &&
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24" />)}
        {state.status === "error" && (
          <ErrorBox title={en.feed.errorTitle} body={en.feed.errorBody} error={state.error} onRetry={state.retry} />
        )}
        {state.status === "success" && data.items.length === 0 && (
          <div className="py-8 text-center">
            <p className="font-semibold">{en.feed.emptyTitle(fmtDate(since))}</p>
            <p className="mt-1 text-small text-muted-foreground">{since <= MIN_SINCE ? en.feed.emptyBodyAtMin : en.feed.emptyBody}</p>
            {since > MIN_SINCE && <Button className="mt-3" onClick={onLookBack}>{en.feed.emptyAction}</Button>}
          </div>
        )}
        {data && data.items.length > 0 && (
          <div className={cn("space-y-3", state.status === "loading" && "opacity-60")}>
            {data.meta.stale && <StaleNote fetchedAt={data.meta.fetchedAt} text={en.feed.stale} />}
            {data.truncated && <p className="text-caption text-muted-foreground">{en.feed.partial(data.total)}</p>}
            <ul className="space-y-3">
              {data.items.map((c) => <li key={c.id}><ChangeCard c={c} selected={c.id === selectedId} onSelect={onSelect} /></li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function ChangeCard({ c, selected, onSelect }: { c: Change; selected: boolean; onSelect: (c: Change) => void }) {
  const citation = en.card.citation(c.title, c.label);
  const date = fmtDate(c.startsOn);
  const tags = [...c.changeTypes.map((t) => en.tag[t] ?? t.replace(/_/g, " ")), ...(c.removed ? [en.tag.removed] : [])];
  const agency = c.agencyHeading || AGENCY_NAMES[c.agencyHeading] || "";
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={en.card.aria(c.heading || c.label, citation, agency, date)}
      onClick={() => onSelect(c)}
      className={cn(
        "surface-card w-full rounded-xl border p-4 text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        selected ? "border-ring bg-selected" : "border-border",
      )}
    >
      <p className="font-semibold">{c.heading || c.label}</p>
      <p className="mt-1 text-small text-muted-foreground">{citation}{agency && ` · ${agency}`}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {date && <span className="text-caption tabular">{en.card.changed(date)}</span>}
        {tags.map((t) => <Badge key={t}>{t}</Badge>)}
      </div>
    </button>
  );
}
