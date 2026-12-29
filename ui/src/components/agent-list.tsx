import { useId } from "react";
import { Chevron, Css, cx, Fold, formatMs, formatTokens, Shimmer, StatusIcon, statusWord, useControlled, useElapsed, type Status } from "../lib";

export type Subagent = {
  id: string;
  /** Its role: "Explorer" */
  name: string;
  /** What it was asked to do */
  task: string;
  status: Status;
  /** What it is doing right now */
  activity?: string;
  tools?: number;
  tokens?: number;
  startedAt?: number;
  duration?: number;
};

/** The subagents working for the main agent, one row each. */
export function AgentList({ agents, onOpen, defaultOpen = true, open: openProp, onOpenChange, className }: { agents: Subagent[]; onOpen?: (id: string) => void; defaultOpen?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void; className?: string }) {
  const id = useId();
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const running = agents.filter((a) => a.status === "running").length;
  return (
    <section className={cx("bui bui-card bui-agents", className)} aria-label="Subagents">
      <Css id="agents">{css}</Css>
      <button type="button" className="bui-agents__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>{agents.length} {agents.length === 1 ? "subagent" : "subagents"}</span>
        <span className="bui-num">{running > 0 ? `${running} running` : "All finished"}</span>
        <Chevron />
      </button>
      <Fold open={open} id={id}>
        <ul>{agents.map((agent) => <Row key={agent.id} agent={agent} onOpen={onOpen} />)}</ul>
      </Fold>
    </section>
  );
}

function Row({ agent, onOpen }: { agent: Subagent; onOpen?: (id: string) => void }) {
  const running = agent.status === "running";
  const measured = useElapsed(running, agent.startedAt);
  const ms = running ? measured : (agent.duration ?? measured);
  const facts = [
    agent.tools != null && `${agent.tools} ${agent.tools === 1 ? "tool call" : "tool calls"}`,
    agent.tokens != null && `${formatTokens(agent.tokens)} tokens`,
    ms != null && formatMs(ms, running),
  ].filter(Boolean);
  const body = (
    <>
      <StatusIcon status={agent.status} key={agent.status} />
      <span className="bui-agents__text">
        <span className="bui-agents__title">
          <span>{agent.name}</span>
          <span className="bui-sr">{statusWord(agent.status)}</span>
          <span className="bui-clip" title={agent.task}>{agent.task}</span>
        </span>
        <span className="bui-agents__facts">
          {running && agent.activity && <Shimmer className="bui-clip" key={agent.activity}>{agent.activity}</Shimmer>}
          <span className="bui-num">{facts.join(" · ")}</span>
        </span>
      </span>
    </>
  );
  return <li>{onOpen ? <button type="button" className="bui-agents__row" onClick={() => onOpen(agent.id)}>{body}</button> : <div className="bui-agents__row">{body}</div>}</li>;
}

const css = `
.bui-agents__head { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 36px; padding: 0 12px; border-radius: var(--aui-radius-lg); font-weight: 500; }
.bui-agents__head > .bui-num { flex: 1; font-weight: 400; }
.bui-agents__head:focus-visible { outline-offset: -2px; }
.bui-agents ul { padding: 0 6px 6px; }
.bui-agents__row { display: flex; align-items: flex-start; gap: 9px; width: 100%; padding: 7px 8px; border-radius: var(--aui-radius); }
button.bui-agents__row:hover { background: var(--aui-subtle); }
.bui-agents__row > svg { margin-top: 3px; }
.bui-agents__text { display: grid; flex: 1; min-width: 0; }
.bui-agents__title { display: flex; gap: 7px; min-width: 0; }
.bui-agents__title > span:first-child { flex: none; font-weight: 500; }
.bui-agents__title > span:last-child { color: var(--aui-muted); }
.bui-agents__facts { display: flex; flex-wrap: wrap; column-gap: 8px; color: var(--aui-muted); font-size: 12px; line-height: 18px; }
`;
