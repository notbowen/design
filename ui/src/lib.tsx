import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CheckIcon, ChevronIcon, CopyIcon } from "./icons";

/** Where a piece of agent work stands. Every component that shows progress uses these words. */
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "cancelled";

const STATUS_WORD: Record<Status, string> = {
  queued: "Queued",
  running: "Running",
  waiting: "Needs you",
  success: "Done",
  error: "Failed",
  cancelled: "Stopped",
};
export const statusWord = (status: Status) => STATUS_WORD[status];

export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

/** React 19 hoists this into <head> once, however many components render it. */
export function Css({ id, children }: { id: string; children: string }) {
  return (
    <style href={`bownt-ui-${id}`} precedence="bownt-ui">
      {children}
    </style>
  );
}

/** State that the parent may take over by passing `value`. */
export function useControlled<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(initial);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
}

/** Milliseconds since `startedAt` while running, then the time it stopped at. */
export function useElapsed(running: boolean, startedAt?: number) {
  const start = useRef<number | null>(null);
  const [ms, setMs] = useState<number>();
  useEffect(() => {
    if (!running) return;
    start.current = startedAt ?? Date.now();
    const tick = () => setMs(Math.max(0, Date.now() - start.current!));
    tick();
    const timer = window.setInterval(tick, 100);
    return () => {
      window.clearInterval(timer);
      tick();
    };
  }, [running, startedAt]);
  return ms;
}

/** 340ms, 12.3s, 2m 05s, 3h 12m */
export function formatMs(ms: number, live = false) {
  if (!live && ms < 1000) return `${Math.max(1, Math.round(ms))}ms`;
  if (ms < 60_000) return `${(Math.floor(ms / 100) / 10).toFixed(1)}s`;
  const s = Math.floor(ms / 1000);
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, "0")}m`;
}

/**
 * A time that holds still while it counts. Only the digits are tabular:
 * Bownt Sans also gives the period a full digit's width in tabular figures.
 */
export function Time({ ms, live = false }: { ms: number; live?: boolean }) {
  const text = formatMs(ms, live);
  return (
    <span className="bui-num" data-live={live || undefined}>
      {live ? text.split(".").map((part, i) => [i > 0 && ".", <span key={i}>{part}</span>]) : text}
    </span>
  );
}

/** 840, 12.4k, 1.2M */
export function formatTokens(n: number) {
  const short = (v: number, unit: string) => `${v >= 100 ? Math.round(v) : Number(v.toFixed(1))}${unit}`;
  if (n < 1000) return String(Math.round(n));
  return n < 999_500 ? short(n / 1000, "k") : short(n / 1_000_000, "M");
}

export function Fold({ open, id, children }: { open: boolean; id?: string; children: ReactNode }) {
  return (
    <div className="bui-fold" data-open={open || undefined} id={id} inert={!open}>
      <div>{children}</div>
    </div>
  );
}

export const Chevron = () => <ChevronIcon className="bui-chevron" />;

/** A label with a light sweeping over it while `active`. */
export function Shimmer({ active = true, children, className }: { active?: boolean; children: string; className?: string }) {
  return (
    <span className={cx(active && "bui-shimmer", className)} data-text={children}>
      {children}
    </span>
  );
}

export function Path({ path, className }: { path: string; className?: string }) {
  const cut = path.lastIndexOf("/") + 1;
  return (
    <span className={cx("bui-path", className)} title={path}>
      <span>{path.slice(0, cut)}</span>
      <span>{path.slice(cut)}</span>
    </span>
  );
}

/** +12 −3. Zero counts are left out. */
export function DiffCount({ added, removed }: { added: number; removed: number }) {
  return (
    <span className="bui-num">
      <span className="bui-sr">{`${added} lines added, ${removed} removed`}</span>
      <span aria-hidden="true">
        {added > 0 && <span className="bui-add">+{added}</span>}
        {added > 0 && removed > 0 && " "}
        {removed > 0 && <span className="bui-del">−{removed}</span>}
      </span>
    </span>
  );
}

export function StatusIcon({ status, size = 14 }: { status: Status; size?: number }) {
  const box = { viewBox: "0 0 16 16", width: size, height: size, fill: "none", "aria-hidden": true, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (status === "running")
    return (
      <svg {...box} className="bui-spin" stroke="currentColor" strokeWidth={1.8}>
        <circle cx="8" cy="8" r="5.75" opacity={0.2} />
        <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
      </svg>
    );
  if (status === "queued")
    return (
      <svg {...box} stroke="var(--aui-tertiary)" strokeWidth={1.4}>
        <circle cx="8" cy="8" r="5.75" strokeDasharray="2.2 2.32" />
      </svg>
    );
  const fill = { waiting: "var(--aui-amber)", success: "var(--aui-green)", error: "var(--aui-red)", cancelled: "var(--aui-tertiary)" }[status];
  const mark = { waiting: "M8 4.9v3.5M8 11v.05", success: "M5.2 8.2 7.1 10l3.7-3.9", error: "M8 4.9v3.5M8 11v.05", cancelled: "M5.6 8h4.8" }[status];
  return (
    <svg {...box} className="bui-in">
      <circle cx="8" cy="8" r="6.5" fill={fill} />
      <path d={mark} stroke={status === "waiting" ? "#1c1c1e" : "var(--aui-surface)"} strokeWidth={1.6} />
    </svg>
  );
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = useCallback(() => void writeClipboard(text).then(setCopied), [text]);
  return (
    <button type="button" className="bui-copy" aria-label={copied ? "Copied" : label} title={copied ? "Copied" : label} onClick={copy}>
      <Css id="copy">{`
.bui-copy { display: grid; flex: none; place-items: center; width: 24px; height: 24px; border-radius: var(--aui-radius-sm); color: var(--aui-tertiary); transition: background-color 140ms ease, color 140ms ease; }
.bui-copy:hover { background: var(--aui-subtle); color: var(--aui-ink); }
@media (pointer: coarse) { .bui-copy { width: 32px; height: 32px; } }
`}</Css>
      {copied ? <CheckIcon className="bui-in" /> : <CopyIcon />}
    </button>
  );
}
