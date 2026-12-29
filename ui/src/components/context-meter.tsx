import type { ComponentPropsWithRef } from "react";
import { Css, cx, formatTokens } from "../lib";
import { Button } from "./button";

export type ContextPart = { label: string; tokens: number; color?: "blue" | "teal" | "purple" | "pink" | "amber" };

const ORDER = ["purple", "teal", "blue", "amber", "pink"] as const;
const level = (share: number) => (share >= 0.95 ? "danger" : share >= 0.8 ? "warning" : undefined);

/** What fills the context window, part by part. */
export function ContextMeter({ parts, limit, onCompact, compacting, className }: { parts: ContextPart[]; limit: number; onCompact?: () => void; compacting?: boolean; className?: string }) {
  const used = parts.reduce((sum, p) => sum + p.tokens, 0);
  const share = used / limit;
  const scale = Math.max(used, limit);
  return (
    <section className={cx("bui bui-card bui-ctx", className)} aria-label="Context window" data-level={level(share)}>
      <Css id="context">{css}</Css>
      <header>
        <h3>Context</h3>
        <span className="bui-num"><strong>{formatTokens(used)}</strong> of {formatTokens(limit)}</span>
        <span className="bui-ctx__share">{Math.round(share * 100)}%</span>
      </header>
      <div className="bui-ctx__bar" aria-hidden="true">
        {parts.map((part, i) => (
          <span key={part.label} style={{ width: `${(part.tokens / scale) * 100}%`, background: `var(--aui-${part.color ?? ORDER[i % ORDER.length]})` }} />
        ))}
      </div>
      <ul>
        {parts.map((part, i) => (
          <li key={part.label}>
            <i style={{ background: `var(--aui-${part.color ?? ORDER[i % ORDER.length]})` }} />
            <span className="bui-clip">{part.label}</span>
            <span className="bui-num">{formatTokens(part.tokens)}</span>
          </li>
        ))}
        <li>
          <i className="bui-ctx__free" />
          <span className="bui-clip">Free</span>
          <span className="bui-num">{formatTokens(Math.max(0, limit - used))}</span>
        </li>
      </ul>
      {onCompact && <Button size="sm" loading={compacting} onClick={onCompact}>{compacting ? "Compacting" : "Compact now"}</Button>}
    </section>
  );
}

/** The same number as a small ring, for the composer or a status bar. */
export function ContextRing({ used, limit, className, ...rest }: ComponentPropsWithRef<"button"> & { used: number; limit: number }) {
  const share = Math.min(1, used / limit);
  const label = `Context ${Math.round((used / limit) * 100)}% full, ${formatTokens(used)} of ${formatTokens(limit)} tokens`;
  return (
    <button type="button" aria-label={label} title={label} {...rest} className={cx("bui bui-ring", className)} data-level={level(used / limit)}>
      <Css id="context">{css}</Css>
      <svg viewBox="0 0 16 16" width={16} height={16} fill="none" strokeWidth={2} aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="var(--aui-border-strong)" />
        <circle cx="8" cy="8" r="6" stroke="currentColor" pathLength={1} strokeDasharray={`${share} 1`} transform="rotate(-90 8 8)" />
      </svg>
      <span className="bui-num">{Math.round((used / limit) * 100)}%</span>
    </button>
  );
}

const css = `
.bui-ctx { padding: 8px 14px 14px; }
.bui-ctx header { display: flex; align-items: center; gap: 8px; min-height: 28px; }
.bui-ctx h3 { flex: 1; font-size: 13px; font-weight: 500; }
.bui-ctx strong { color: var(--aui-ink); font-weight: 500; }
.bui-ctx__share { font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
.bui-ctx__bar { display: flex; gap: 2px; height: 8px; margin: 6px 0 10px; overflow: hidden; border-radius: 3px; background: var(--aui-subtle); }
.bui-ctx__bar > span { flex: none; min-width: 2px; transition: width 600ms var(--aui-ease); }
.bui-ctx li { display: flex; align-items: center; gap: 8px; min-height: 24px; color: var(--aui-muted); }
.bui-ctx li > span:nth-child(2) { flex: 1; }
.bui-ctx i { flex: none; width: 8px; height: 8px; border-radius: 2px; }
.bui-ctx__free { background: var(--aui-subtle); box-shadow: inset 0 0 0 1px var(--aui-border-strong); }
.bui-ctx > .bui-btn { margin-top: 10px; }
.bui-ring { display: inline-flex; flex: none; align-items: center; gap: 5px; height: 28px; padding: 0 6px; border-radius: var(--aui-radius); color: var(--aui-muted); }
.bui-ring:hover { background: var(--aui-subtle); }
.bui-ring circle { transition: stroke-dasharray 600ms var(--aui-ease); }
[data-level="warning"] > header > .bui-ctx__share, .bui-ring[data-level="warning"], .bui-ring[data-level="warning"] .bui-num { color: var(--aui-warning); }
[data-level="danger"] > header > .bui-ctx__share, .bui-ring[data-level="danger"], .bui-ring[data-level="danger"] .bui-num { color: var(--aui-danger); }
`;
