import { Children, isValidElement, useId, useState, type ReactElement, type ReactNode } from "react";
import { EditIcon, FileIcon, GlobeIcon, RetryIcon, SearchIcon, TerminalIcon, WrenchIcon, AgentIcon } from "../icons";
import { Chevron, Css, cx, Fold, Shimmer, StatusIcon, statusWord, Time, useControlled, useElapsed, type Status } from "../lib";
import { Button } from "./button";

export type ToolKind = "read" | "edit" | "search" | "run" | "web" | "agent" | "other";

const ICONS = { read: FileIcon, edit: EditIcon, search: SearchIcon, run: TerminalIcon, web: GlobeIcon, agent: AgentIcon, other: WrenchIcon };

export type ToolCallProps = {
  /** The tool's name as the agent calls it: "Read", "Bash" */
  name: string;
  /** Picks the icon */
  kind?: ToolKind;
  /** What the call is about: a path, a command, a query */
  summary?: ReactNode;
  status: Status;
  /** A short fact on the right once done, such as "214 lines" or a DiffCount */
  result?: ReactNode;
  /** ms since epoch. The live timer counts from here. */
  startedAt?: number;
  /** Final time in ms. Otherwise measured while running. */
  duration?: number;
  /** Shown when status is "error". The card opens by itself when a call fails. */
  error?: string;
  onRetry?: () => void;
  /** Details inside the card: a CodeBlock, Terminal or Diff */
  children?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/** One tool call in one line. Opens to show its input and output. */
export function ToolCall({ name, kind = "other", summary, status, result, startedAt, duration, error, onRetry, children, defaultOpen = false, open: openProp, onOpenChange, className }: ToolCallProps) {
  const id = useId();
  const [open, setOpen] = useControlled(openProp, defaultOpen || status === "error", onOpenChange);
  const [seen, setSeen] = useState(status);
  if (status !== seen) {
    setSeen(status);
    if (status === "error" && !open) setOpen(true);
  }
  const running = status === "running";
  const measured = useElapsed(running, startedAt);
  const ms = running ? measured : (duration ?? measured);
  const Icon = ICONS[kind];
  const failed = status === "error";
  const expandable = children != null || failed;

  const line = (
    <>
      <Icon className="bui-tool__icon" />
      <code className="bui-tool__name">{name}</code>
      <span className="bui-tool__summary bui-clip" title={typeof summary === "string" ? summary : undefined}>{summary}</span>
      {status === "success" && result != null && <span className="bui-num">{result}</span>}
      <span className="bui-tool__status" data-status={status} key={status}>
        <StatusIcon status={status} />
        {running || status === "success" ? ms != null && <Time ms={ms} live={running} /> : <span className="bui-tool__word">{statusWord(status)}</span>}
      </span>
      {expandable && <Chevron />}
    </>
  );

  return (
    <div className={cx("bui bui-card bui-tool", className)} data-open={(open && expandable) || undefined}>
      <Css id="tool">{css}</Css>
      <span className="bui-sr" role="status">{`${name}: ${statusWord(status)}`}</span>
      {expandable ? (
        <button type="button" className="bui-tool__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{line}</button>
      ) : (
        <div className="bui-tool__head">{line}</div>
      )}
      {expandable && (
        <Fold open={open} id={id}>
          <div className="bui-tool__body">
            {failed && (
              <div className="bui-tool__error">
                <p dir="auto">{error ?? "The tool call failed."}</p>
                {onRetry && <Button size="sm" icon={<RetryIcon />} onClick={onRetry}>Retry</Button>}
              </div>
            )}
            {children}
          </div>
        </Fold>
      )}
    </div>
  );
}

export type ToolGroupProps = {
  /** ToolCall elements. The group reads their status, kind and duration. */
  children: ReactNode;
  /** Defaults to "Used 4 tools" */
  label?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/** Folds a run of tool calls into one line. */
export function ToolGroup({ children, label, defaultOpen = false, open: openProp, onOpenChange, className }: ToolGroupProps) {
  const id = useId();
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const calls = Children.toArray(children).filter(isValidElement).map((c) => (c as ReactElement<ToolCallProps>).props);
  const running = calls.some((c) => c.status === "running");
  const failed = calls.filter((c) => c.status === "error").length;
  const total = calls.every((c) => c.duration != null) ? calls.reduce((sum, c) => sum + c.duration!, 0) : undefined;
  const kinds = [...new Set(calls.map((c) => c.kind ?? "other"))].slice(0, 3);
  const title = running ? "Using tools…" : (label ?? `Used ${calls.length} ${calls.length === 1 ? "tool" : "tools"}`);
  return (
    <div className={cx("bui bui-tools", className)}>
      <Css id="tool">{css}</Css>
      <button type="button" className="bui-tools__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="bui-tools__icons" aria-hidden="true">
          {kinds.map((kind) => {
            const Icon = ICONS[kind];
            return <span key={kind}><Icon size={13} /></span>;
          })}
        </span>
        <Shimmer active={running} className="bui-clip" key={title}>{title}</Shimmer>
        {failed > 0 && <span className="bui-tools__failed">{failed} failed</span>}
        {!running && total != null && <Time ms={total} />}
        <Chevron />
      </button>
      <Fold open={open} id={id}>
        <div className="bui-tools__list">{children}</div>
      </Fold>
    </div>
  );
}

const css = `
.bui-tool__head { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 36px; padding: 0 10px; border-radius: var(--aui-radius-lg); transition: background-color 140ms ease; }
.bui-tool[data-open] > .bui-tool__head { border-radius: var(--aui-radius-lg) var(--aui-radius-lg) 0 0; }
button.bui-tool__head:hover { background: var(--aui-subtle); }
button.bui-tool__head:focus-visible { outline-offset: -2px; }
.bui-tool__icon { color: var(--aui-tertiary); }
.bui-tool__name { flex: none; max-width: 45%; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bui-tool__summary { flex: 1; color: var(--aui-muted); }
.bui-tool__status { display: inline-flex; flex: none; align-items: center; gap: 5px; }
.bui-tool__word { color: var(--aui-muted); font-size: 12px; }
.bui-tool__status[data-status="error"] .bui-tool__word { color: var(--aui-danger); }
.bui-tool__status[data-status="waiting"] .bui-tool__word { color: var(--aui-warning); }
.bui-tool__body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 2px 8px 8px; }
.bui-tool__error { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 7px 8px 7px 11px; border-radius: var(--aui-radius); background: var(--aui-danger-soft); color: var(--aui-danger); }
.bui-tool__error p { min-width: 0; overflow-wrap: anywhere; }
.bui-tools__head { display: flex; align-items: center; gap: 8px; max-width: 100%; min-height: 32px; padding: 0 8px 0 0; border-radius: var(--aui-radius); color: var(--aui-muted); font-weight: 500; }
.bui-tools__head:hover { color: var(--aui-ink); }
.bui-tools__icons { display: flex; flex: none; }
.bui-tools__icons > span { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; background: var(--aui-surface); box-shadow: var(--aui-shadow-card), 0 0 0 2px var(--aui-canvas); color: var(--aui-muted); }
.bui-tools__icons > span + span { margin-left: -5px; }
.bui-tools__failed { color: var(--aui-danger); font-size: 12px; }
.bui-tools__list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; padding: 6px 0 4px; }
@media (pointer: coarse) { .bui-tool__head, .bui-tools__head { min-height: 44px; } }
`;
