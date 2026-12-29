import { type ReactNode } from "react";
import { ListIcon } from "../icons";
import { Css, cx, StatusIcon, statusWord, type Status } from "../lib";
import { askCss } from "./approval";
import { Badge } from "./badge";
import { Button } from "./button";

export type PlanStep = { title: string; /** How, and in which files */ detail?: ReactNode };

export type PlanProps = {
  title: string;
  steps: PlanStep[];
  decision?: "approved" | "revising";
  onApprove: () => void;
  /** The person wants changes. Point them to the composer. */
  onRevise: () => void;
  className?: string;
};

/** A plan to read before the agent touches any file. */
export function Plan({ title, steps, decision, onApprove, onRevise, className }: PlanProps) {
  return (
    <section className={cx("bui bui-card bui-ask", className)} aria-label="Plan">
      <Css id="ask">{askCss}</Css>
      <Css id="plan">{css}</Css>
      <div className="bui-ask__head">
        <ListIcon size={16} className="bui-plan__icon" />
        <h3>{title}</h3>
        {decision && <Badge tone={decision === "approved" ? "success" : "neutral"}>{decision === "approved" ? "Approved" : "Being revised"}</Badge>}
      </div>
      <ol className="bui-plan">
        {steps.map((step) => (
          <li key={step.title}>
            <span className="bui-plan__title">{step.title}</span>
            {step.detail && <div>{step.detail}</div>}
          </li>
        ))}
      </ol>
      {!decision && (
        <div className="bui-ask__actions">
          <Button variant="primary" onClick={onApprove}>Approve and start</Button>
          <Button onClick={onRevise}>Ask for changes</Button>
        </div>
      )}
    </section>
  );
}

export type Task = { id: string; title: string; status: Status };

/** The agent's own to-do list, updated as it works. */
export function TaskList({ tasks, title = "Tasks", className }: { tasks: Task[]; title?: string; className?: string }) {
  const done = tasks.filter((t) => t.status === "success").length;
  return (
    <section className={cx("bui bui-card bui-tasks", className)} aria-label={title}>
      <Css id="plan">{css}</Css>
      <header>
        <h3>{title}</h3>
        <span className="bui-num">{done} of {tasks.length}</span>
      </header>
      <ul>
        {tasks.map((task) => (
          <li key={task.id} data-status={task.status} aria-current={task.status === "running" ? "step" : undefined}>
            <StatusIcon status={task.status} key={task.status} />
            <span className="bui-sr">{statusWord(task.status)}: </span>
            <span>{task.title}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const css = `
.bui-plan__icon { color: var(--aui-tertiary); }
.bui-plan { display: grid; gap: 8px; counter-reset: step; }
.bui-plan > li { display: grid; grid-template-columns: 20px minmax(0, 1fr); column-gap: 8px; counter-increment: step; }
.bui-plan > li::before { content: counter(step); display: grid; place-items: center; width: 20px; height: 20px; border-radius: var(--aui-radius-sm); background: var(--aui-subtle); color: var(--aui-muted); font-size: 12px; font-weight: 500; }
.bui-plan > li > div { grid-column: 2; color: var(--aui-muted); overflow-wrap: anywhere; }
.bui-plan__title { font-weight: 500; }
.bui-tasks { padding: 4px 0 8px; }
.bui-tasks header { display: flex; align-items: center; justify-content: space-between; min-height: 34px; padding: 0 14px; }
.bui-tasks h3 { font-size: 13px; font-weight: 500; }
.bui-tasks li { display: flex; align-items: flex-start; gap: 8px; padding: 4px 14px; color: var(--aui-muted); transition: color 240ms ease; }
.bui-tasks li > svg { margin-top: 3px; }
.bui-tasks li > span:last-child { min-width: 0; overflow-wrap: anywhere; }
.bui-tasks li[data-status="running"] { color: var(--aui-ink); font-weight: 500; }
.bui-tasks li[data-status="success"], .bui-tasks li[data-status="cancelled"] { color: var(--aui-tertiary); }
`;
