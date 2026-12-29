import type { ReactNode } from "react";
import { BranchIcon } from "../icons";
import { Css, cx, StatusIcon, statusWord, type Status } from "../lib";

export type Session = {
  id: string;
  title: string;
  status: Status;
  branch?: string;
  /** "4m", "Yesterday" */
  when?: string;
  /** Heading the session is listed under: "Today" */
  group?: string;
};

/** Past and running sessions for the sidebar. Finished ones stay quiet; the rest show their state. */
export function SessionList({ sessions, activeId, onSelect, action, className }: { sessions: Session[]; activeId?: string; onSelect: (id: string) => void; /** Above the list: a "New session" button */ action?: ReactNode; className?: string }) {
  const groups = [...new Set(sessions.map((s) => s.group ?? ""))];
  return (
    <nav className={cx("bui bui-sessions", className)} aria-label="Sessions">
      <Css id="sessions">{css}</Css>
      {action}
      {groups.map((group) => (
        <div key={group}>
          {group && <h3>{group}</h3>}
          <ul>
            {sessions.filter((s) => (s.group ?? "") === group).map((session) => (
              <li key={session.id}>
                <button type="button" aria-current={session.id === activeId ? "page" : undefined} onClick={() => onSelect(session.id)}>
                  <span className="bui-sessions__top">
                    <span className="bui-clip" title={session.title}>{session.title}</span>
                    {session.status === "success" ? session.when && <span className="bui-num">{session.when}</span> : <StatusIcon status={session.status} key={session.status} />}
                    {session.status !== "success" && <span className="bui-sr">{statusWord(session.status)}</span>}
                  </span>
                  {session.branch && <span className="bui-sessions__branch"><BranchIcon size={12} /><span className="bui-clip">{session.branch}</span></span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

const css = `
.bui-sessions { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; align-content: start; }
.bui-sessions h3 { padding: 0 8px 4px; color: var(--aui-tertiary); font-size: 12px; font-weight: 500; }
.bui-sessions li > button { display: grid; width: 100%; padding: 6px 8px; border-radius: var(--aui-radius); transition: background-color 140ms ease; }
.bui-sessions li > button:hover, .bui-sessions li > button[aria-current] { background: var(--aui-subtle); }
.bui-sessions li > button[aria-current] .bui-sessions__top { font-weight: 500; }
.bui-sessions__top { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
.bui-sessions__branch { display: flex; align-items: center; gap: 4px; min-width: 0; color: var(--aui-tertiary); font-family: var(--aui-font-mono); font-size: 11.5px; line-height: 17px; }
@media (pointer: coarse) { .bui-sessions li > button { min-height: 44px; align-content: center; } }
`;
