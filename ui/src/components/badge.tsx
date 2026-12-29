import type { ReactNode } from "react";
import { Css, cx } from "../lib";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

/** A small tinted tag for a state or a count. */
export function Badge({ tone = "neutral", icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cx("bui bui-badge", className)} data-tone={tone}>
      <Css id="badge">{css}</Css>
      {icon}
      <span className="bui-clip">{children}</span>
    </span>
  );
}

/** Keyboard keys: `<Kbd keys={["⌘", "K"]} />` */
export function Kbd({ keys }: { keys: string | string[] }) {
  return (
    <span className="bui bui-kbd">
      <Css id="badge">{css}</Css>
      {[keys].flat().map((key) => (
        <kbd key={key}>{key}</kbd>
      ))}
    </span>
  );
}

const css = `
.bui-badge {
  display: inline-flex; flex: none; align-items: center; gap: 4px;
  max-width: 100%; height: 20px; padding: 0 6px; border-radius: var(--aui-radius-sm);
  background: var(--aui-subtle); color: var(--aui-muted);
  font-size: 12px; font-weight: 500; line-height: 16px; font-variant-numeric: tabular-nums; vertical-align: middle;
}
.bui-badge svg { width: 12px; height: 12px; }
.bui-badge[data-tone="info"] { background: var(--aui-info-soft); color: var(--aui-info); }
.bui-badge[data-tone="success"] { background: var(--aui-success-soft); color: var(--aui-success); }
.bui-badge[data-tone="warning"] { background: var(--aui-warning-soft); color: var(--aui-warning); }
.bui-badge[data-tone="danger"] { background: var(--aui-danger-soft); color: var(--aui-danger); }
.bui-kbd { display: inline-flex; color: inherit; flex: none; gap: 2px; vertical-align: middle; }
.bui-kbd kbd {
  display: grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 4px;
  background: var(--aui-surface); box-shadow: var(--aui-shadow-card);
  color: var(--aui-muted); font-family: var(--aui-font); font-size: 11px; font-weight: 500; line-height: 1;
}
`;
