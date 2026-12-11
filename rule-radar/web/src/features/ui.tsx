// Minimal hand-written equivalents of shadcn primitives (CLI skipped for speed; see notes.md).
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { en } from "@/copy/en";
import { ApiClientError } from "@/lib/api";

export function Button({ className, variant = "default", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" | "ghost" }) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-small font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50",
        variant === "default" && "bg-primary text-primary-foreground hover:opacity-90",
        variant === "outline" && "border border-border bg-background/60 hover:bg-muted",
        variant === "ghost" && "hover:bg-muted",
        className,
      )}
    />
  );
}

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-sm border border-border px-2 py-0.5 text-caption font-medium", className)}>
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-muted", className)} />;
}

export function ErrorBox({ title, body, error, onRetry }: { title: string; body: string; error: unknown; onRetry: () => void }) {
  const offline = (error instanceof ApiClientError && error.status === 0) || (typeof navigator !== "undefined" && !navigator.onLine);
  return (
    <div role="alert" className="rounded-xl border border-warning-border bg-warning-bg p-4">
      <p className="flex items-center gap-2 font-semibold text-warning"><AlertTriangle aria-hidden className="size-4" />{title}</p>
      <p className="mt-1 text-small">{offline ? en.error.offline : body}</p>
      <Button variant="outline" className="mt-3" onClick={onRetry}>{en.action.retry}</Button>
    </div>
  );
}

export function StaleNote({ fetchedAt, text }: { fetchedAt?: string; text: (t: string) => string }) {
  if (!fetchedAt) return null;
  return <p className="rounded-lg bg-warning-bg px-3 py-2 text-caption text-warning">{text(new Date(fetchedAt).toLocaleString("en-US"))}</p>;
}
