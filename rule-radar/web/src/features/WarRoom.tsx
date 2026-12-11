// War Room: the owner talks to the agent team from inside the app.
// Messages become GitHub issues; the Claude Code GitHub Action runs Atlas + the team on them,
// answers questions, and opens pull requests for fixes. Replies are read back from the issue.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ExternalLink, KeyRound, LogOut, MessageSquare, RefreshCw, Send } from "lucide-react";
import type { WarRoomItem, WarRoomThreadResponse } from "@shared/types";
import { AGENTS, findAgent } from "@shared/agents";
import { ApiClientError, warroomList, warroomPost, warroomThread } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Badge, Button, Skeleton } from "@/features/ui";

const KEY_STORE = "rr.warroomKey"; // sessionStorage only: gone when the tab closes
const POLL_MS = 20_000;

const fmt = (iso: string) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
const errText = (e: unknown) => (e instanceof ApiClientError ? e.message : "Something went wrong. Try again.");
const isBot = (author: string) => author.endsWith("[bot]") || author === "claude";

/** Pull the owner's quoted request out of the issue body (lines starting with "> "). */
function quoted(body: string): string {
  const lines = body.split("\n").filter((l) => l.startsWith("> ")).map((l) => l.slice(2));
  return lines.length ? lines.join("\n") : body;
}

export function WarRoom({ enabled }: { enabled: boolean | null }) {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY_STORE) ?? "");
  const [keyDraft, setKeyDraft] = useState("");
  const [items, setItems] = useState<WarRoomItem[] | null>(null);
  const [listErr, setListErr] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [thread, setThread] = useState<WarRoomThreadResponse | null>(null);
  const [agent, setAgent] = useState("orchestrator");
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState("");
  const [sent, setSent] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);

  const signOut = useCallback(() => { sessionStorage.removeItem(KEY_STORE); setKey(""); setItems(null); setThread(null); setOpen(null); }, []);

  const loadList = useCallback(async () => {
    if (!key) return;
    try { setItems((await warroomList(key)).items); setListErr(""); }
    catch (e) { if (e instanceof ApiClientError && e.code === "unauthorized") signOut(); setListErr(errText(e)); }
  }, [key, signOut]);

  const loadThread = useCallback(async (n: number) => {
    if (!key) return;
    try { setThread(await warroomThread(key, n)); } catch (e) { setListErr(errText(e)); }
  }, [key]);

  useEffect(() => { void loadList(); }, [loadList]);
  useEffect(() => { if (open) void loadThread(open); else setThread(null); }, [open, loadThread]);
  // Agents reply asynchronously (a GitHub Action run takes a few minutes): poll while the page is open.
  useEffect(() => {
    if (!key) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") { void loadList(); if (open) void loadThread(open); } }, POLL_MS);
    return () => clearInterval(t);
  }, [key, open, loadList, loadThread]);

  const unlock = async (e: FormEvent) => {
    e.preventDefault();
    const k = keyDraft.trim();
    if (!k) return;
    try {
      const r = await warroomList(k);
      sessionStorage.setItem(KEY_STORE, k);
      setKey(k); setItems(r.items); setListErr(""); setKeyDraft("");
    } catch (err) { setListErr(errText(err)); }
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!msg.trim() || sending) return;
    setSending(true); setSendErr(""); setSent("");
    try {
      const pageUrl = sessionStorage.getItem("rr.lastAppUrl") ?? "/";
      const r = await warroomPost(key, { agent, message: msg, pageUrl, issue: open ?? undefined });
      setMsg("");
      setSent(open ? "Sent. The team will reply here in a few minutes." : `Request #${r.item.number} sent. The team usually replies in a few minutes.`);
      if (!open) setOpen(r.item.number);
      await loadList();
      if (open) await loadThread(open);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "unauthorized") signOut();
      setSendErr(errText(err));
    } finally { setSending(false); }
  };

  const picked = findAgent(agent)!;

  if (enabled === false) {
    return (
      <section className="glass rounded-2xl p-6">
        <h2 className="text-h2 font-semibold">War Room is not set up yet</h2>
        <p className="mt-2 text-small text-muted-foreground">
          To talk to your agents from here, add <code>WARROOM_PASSWORD</code> and <code>WARROOM_GITHUB_TOKEN</code> in Netlify
          (Site configuration → Environment variables), add the Claude GitHub workflow, then redeploy.
          The steps are in <code>team/workspace/06-netlify/warroom-setup.md</code>.
        </p>
      </section>
    );
  }

  if (!key) {
    return (
      <section className="glass mx-auto max-w-md rounded-2xl p-6">
        <h2 className="flex items-center gap-2 text-h2 font-semibold"><KeyRound aria-hidden className="size-5" />War Room</h2>
        <p className="mt-2 text-small text-muted-foreground">Owner only. Enter the War Room password to talk to your agent team.</p>
        <form onSubmit={unlock} className="mt-4 flex gap-2">
          <label className="sr-only" htmlFor="wr-key">Password</label>
          <input id="wr-key" type="password" autoComplete="current-password" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)}
            className="min-h-11 flex-1 rounded-lg border border-input bg-background px-3 text-small" />
          <Button type="submit">Enter</Button>
        </form>
        {listErr && <p role="alert" className="mt-3 text-small text-warning">{listErr}</p>}
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      {/* Left: conversations */}
      <section aria-labelledby="wr-list-h" className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 id="wr-list-h" className="text-h2 font-semibold">Conversations</h2>
          <div className="flex gap-1">
            <Button variant="ghost" aria-label="Refresh" onClick={() => void loadList()}><RefreshCw aria-hidden className="size-4" /></Button>
            <Button variant="ghost" aria-label="Sign out" onClick={signOut}><LogOut aria-hidden className="size-4" /></Button>
          </div>
        </div>
        <Button variant="outline" className="mt-3 w-full" onClick={() => { setOpen(null); setSent(""); textRef.current?.focus(); }}>
          <MessageSquare aria-hidden className="size-4" />New conversation
        </Button>
        {listErr && <p role="alert" className="mt-3 text-small text-warning">{listErr}</p>}
        <ul className="mt-3 space-y-2">
          {items === null && [0, 1, 2].map((i) => <li key={i}><Skeleton className="h-16" /></li>)}
          {items?.length === 0 && <li className="text-small text-muted-foreground">No conversations yet. Say hi to Atlas.</li>}
          {items?.map((it) => (
            <li key={it.number}>
              <button type="button" onClick={() => { setOpen(it.number); setSent(""); }} aria-current={open === it.number}
                className={cn("surface-card w-full rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  open === it.number ? "border-primary ring-1 ring-primary" : "border-border hover:bg-muted/60")}>
                <span className="block text-small font-medium">{it.title.replace(/^\[War Room → /, "").replace(/\]/, ":")}</span>
                <span className="mt-1 flex items-center gap-2 text-caption text-muted-foreground">
                  #{it.number} · {fmt(it.createdAt)} · {it.comments} {it.comments === 1 ? "reply" : "replies"}
                  <Badge className={it.state === "open" ? "" : "opacity-70"}>{it.state === "open" ? "Open" : "Done"}</Badge>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Right: thread + composer */}
      <section aria-labelledby="wr-thread-h" className="glass flex flex-col rounded-2xl p-4 sm:p-6">
        <div className="flex items-center gap-2">
          {open && <Button variant="ghost" aria-label="Back to new conversation" onClick={() => setOpen(null)}><ArrowLeft aria-hidden className="size-4" /></Button>}
          <h2 id="wr-thread-h" className="text-h2 font-semibold">{open ? `Conversation #${open}` : "Talk to your team"}</h2>
          {thread && <a href={thread.item.url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-caption underline">Open on GitHub<ExternalLink aria-hidden className="size-3" /></a>}
        </div>

        {open ? (
          <ol className="mt-4 space-y-3" aria-live="polite">
            {!thread && <li><Skeleton className="h-24" /></li>}
            {thread && (
              <li className="ml-auto max-w-[90%] rounded-xl bg-primary/10 p-3">
                <p className="text-caption text-muted-foreground">You · {fmt(thread.item.createdAt)}</p>
                <p className="mt-1 whitespace-pre-wrap text-small">{quoted(thread.body)}</p>
              </li>
            )}
            {thread?.comments.map((c) => (
              <li key={c.url} className={cn("max-w-[90%] rounded-xl p-3", isBot(c.author) ? "surface-card border border-border" : "ml-auto bg-primary/10")}>
                <p className="text-caption text-muted-foreground">{isBot(c.author) ? "Your team (Atlas)" : "You"} · {fmt(c.createdAt)}</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-small">{isBot(c.author) ? c.body : quoted(c.body)}</p>
              </li>
            ))}
            {thread && thread.comments.length === 0 && (
              <li className="text-small text-muted-foreground">The team is on it. Replies show up here automatically (checks every 20 seconds).</li>
            )}
          </ol>
        ) : (
          <p className="mt-2 text-small text-muted-foreground">
            Ask a question, or tell the team what to fix or change. Atlas brings in the right specialists. Fixes arrive as a
            pull request on GitHub for you to approve; nothing goes live until you merge it.
          </p>
        )}

        <form onSubmit={send} className="mt-auto space-y-3 pt-4">
          <label className="flex flex-col text-caption font-medium">Talk to
            <select value={agent} onChange={(e) => setAgent(e.target.value)} className="mt-1 min-h-11 rounded-lg border border-input bg-background px-3 text-small">
              {AGENTS.map((a) => <option key={a.slug} value={a.slug}>{a.name} ({a.role})</option>)}
            </select>
          </label>
          <p className="text-caption text-muted-foreground">{picked.hint}</p>
          <label className="flex flex-col text-caption font-medium">{open ? "Reply" : "Message"}
            <textarea ref={textRef} value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} maxLength={4000}
              placeholder={open ? "Add more detail, approve, or ask for changes…" : "e.g. The redline text is too small on my phone. Make it bigger."}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void send(e); }}
              className="mt-1 rounded-lg border border-input bg-background p-3 text-small" />
          </label>
          {sendErr && <p role="alert" className="text-small text-warning">{sendErr}</p>}
          {sent && <p role="status" className="text-small text-muted-foreground">{sent}</p>}
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption text-muted-foreground">Each message starts a Claude run (uses your API credits).</span>
            <Button type="submit" disabled={sending || !msg.trim()}><Send aria-hidden className="size-4" />{sending ? "Sending…" : `Send to ${picked.name}`}</Button>
          </div>
        </form>
      </section>
    </div>
  );
}
