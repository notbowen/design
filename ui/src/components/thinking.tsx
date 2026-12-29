import { useId, type ReactNode } from "react";
import { ThinkIcon } from "../icons";
import { Chevron, Css, cx, Fold, formatMs, Shimmer, Time, useControlled, useElapsed } from "../lib";

export type ThinkingProps = {
  /** The agent is thinking right now */
  active?: boolean;
  /** What it is on while active: "Reading the test setup". Defaults to "Thinking" */
  label?: string;
  /** Final time in ms. Otherwise measured while active. */
  duration?: number;
  startedAt?: number;
  /** The reasoning text. Without it the line does not open. */
  children?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/** The agent's reasoning as one quiet line that opens to the full text. */
export function Thinking({ active = false, label = "Thinking", duration, startedAt, children, defaultOpen = false, open: openProp, onOpenChange, className }: ThinkingProps) {
  const id = useId();
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const measured = useElapsed(active, startedAt);
  const ms = active ? measured : (duration ?? measured);
  const title = active ? label : ms != null ? `Thought for ${formatMs(ms)}` : "Thought";
  const line = (
    <>
      <ThinkIcon className={active ? "bui-think__rays" : undefined} />
      <Shimmer active={active} className="bui-clip" key={title}>{title}</Shimmer>
      {active && ms != null && ms >= 1000 && <Time ms={ms} live />}
    </>
  );
  return (
    <div className={cx("bui bui-think", className)}>
      <Css id="thinking">{css}</Css>
      <span className="bui-sr" role="status">{active ? label : ""}</span>
      {children == null ? (
        <div className="bui-think__head">{line}</div>
      ) : (
        <>
          <button type="button" className="bui-think__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            {line}
            <Chevron />
          </button>
          <Fold open={open} id={id}>
            <div className="bui-think__text" dir="auto">{children}</div>
          </Fold>
        </>
      )}
    </div>
  );
}

const css = `
.bui-think__head { display: flex; align-items: center; gap: 7px; max-width: 100%; min-height: 28px; padding: 0 7px; margin-left: -7px; border-radius: var(--aui-radius); color: var(--aui-muted); }
.bui-think__head > svg:first-child { color: var(--aui-tertiary); }
.bui-think button.bui-think__head { transition: background-color 140ms ease, color 140ms ease; }
.bui-think button.bui-think__head:hover { background: var(--aui-subtle); color: var(--aui-ink); }
.bui-think__head > svg.bui-think__rays { color: var(--aui-blue); animation: bui-spin 2.4s steps(8) infinite; }
.bui-think__text { max-width: 72ch; margin: 4px 0 6px 6px; padding-left: 14px; border-left: 1px solid var(--aui-border-strong); color: var(--aui-muted); white-space: pre-wrap; overflow-wrap: anywhere; }
@media (pointer: coarse) { .bui-think__head { min-height: 36px; } }
`;
