import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { ShieldIcon } from "../icons";
import { Css, cx, StatusIcon } from "../lib";
import { Badge, Kbd } from "./badge";
import { Button } from "./button";

export type ApprovalDecision = "once" | "always" | "deny";

export type ApprovalProps = {
  /** What the agent wants to do: "Run a command outside the sandbox?" */
  title: string;
  /** Why it asks, or what will happen */
  reason?: ReactNode;
  risk?: "low" | "medium" | "high";
  /** The exact command, diff or arguments */
  children?: ReactNode;
  /** What "always" covers: "npm test in this project". Leave it out to offer only once or deny. */
  alwaysScope?: string;
  /** Set once decided. The card folds into one line that stays in the thread. */
  decision?: ApprovalDecision;
  onDecide: (decision: ApprovalDecision) => void;
  /** Focus the card when it appears, so 1, 2 and 3 work right away. Off by default: it takes focus from the composer. */
  autoFocus?: boolean;
  className?: string;
};

const RISK = { low: "neutral", medium: "warning", high: "danger" } as const;

/** The agent asks before it acts. With focus on the card: 1 allows once, 2 always allows, 3 denies. */
export function Approval({ title, reason, risk, children, alwaysScope, decision, onDecide, autoFocus, className }: ApprovalProps) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (autoFocus && !decision) card.current?.focus({ preventScroll: true });
  }, [autoFocus, decision]);

  if (decision) {
    const word = { once: "Allowed once", always: "Always allowed", deny: "Denied" }[decision];
    return (
      <div className={cx("bui bui-asked bui-in", className)} role="status">
        <Css id="ask">{askCss}</Css>
        <StatusIcon status={decision === "deny" ? "cancelled" : "success"} />
        <span className="bui-asked__word">{word}</span>
        <span className="bui-clip" title={title}>{title}</span>
      </div>
    );
  }

  const options: ApprovalDecision[] = alwaysScope ? ["once", "always", "deny"] : ["once", "deny"];
  const onKeyDown = (event: KeyboardEvent) => {
    const pick = options[Number(event.key) - 1];
    if (!pick || event.metaKey || event.ctrlKey || event.altKey || /INPUT|TEXTAREA/.test((event.target as HTMLElement).tagName)) return;
    event.preventDefault();
    onDecide(pick);
  };
  return (
    <div className={cx("bui bui-card bui-ask", className)} ref={card} tabIndex={-1} role="group" aria-label={title} onKeyDown={onKeyDown}>
      <Css id="ask">{askCss}</Css>
      <div className="bui-ask__head">
        <ShieldIcon size={16} className="bui-ask__shield" />
        <h3>{title}</h3>
        {risk && <Badge tone={RISK[risk]}>{`${risk[0]!.toUpperCase()}${risk.slice(1)} risk`}</Badge>}
      </div>
      {reason && <div className="bui-ask__reason">{reason}</div>}
      {children}
      <div className="bui-ask__actions">
        <Button variant="primary" onClick={() => onDecide("once")} iconRight={<Kbd keys="1" />}>Allow once</Button>
        {alwaysScope && <Button onClick={() => onDecide("always")} iconRight={<Kbd keys="2" />}>Always allow</Button>}
        <Button variant="ghost" onClick={() => onDecide("deny")} iconRight={<Kbd keys={alwaysScope ? "3" : "2"} />}>Deny</Button>
      </div>
      {alwaysScope && <p className="bui-ask__scope">Always covers {alwaysScope}.</p>}
    </div>
  );
}

/** Shared by the cards that wait for the person: Approval, Question and Plan */
export const askCss = `
.bui-ask { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 14px; }
.bui-ask__head { display: flex; align-items: flex-start; gap: 8px; }
.bui-ask__head > svg { margin-top: 2px; }
.bui-ask__head h3 { flex: 1; min-width: 0; font-size: 14px; font-weight: 500; line-height: 20px; overflow-wrap: anywhere; }
.bui-ask__shield { color: var(--aui-orange); }
.bui-ask__reason { color: var(--aui-muted); overflow-wrap: anywhere; }
.bui-ask__actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; }
.bui-ask__actions .bui-kbd { margin-right: -4px; }
.bui-ask__actions .bui-kbd kbd { background: color-mix(in srgb, currentColor 14%, transparent); box-shadow: none; color: inherit; }
.bui-ask__scope { color: var(--aui-tertiary); font-size: 12px; line-height: 16px; }
.bui-asked { display: flex; align-items: center; gap: 7px; min-height: 28px; color: var(--aui-muted); }
.bui-asked__word { flex: none; color: var(--aui-ink); font-weight: 500; }
`;
