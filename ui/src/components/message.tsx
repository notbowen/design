import type { ReactNode } from "react";
import { FileIcon } from "../icons";
import { Css, cx, Path } from "../lib";

/** What the person sent: a gray bubble on the right, with the files they attached above it. */
export function UserMessage({ children, files, className }: { children: ReactNode; files?: string[]; className?: string }) {
  return (
    <div className={cx("bui bui-user", className)}>
      <Css id="message">{css}</Css>
      {files && files.length > 0 && (
        <ul className="bui-chips">
          {files.map((file) => (
            <FileChip key={file} path={file} />
          ))}
        </ul>
      )}
      <div className="bui-user__bubble" dir="auto">{children}</div>
    </div>
  );
}

export type AgentMessageProps = {
  /** Rendered Markdown, or plain paragraphs. Headings, lists, links, tables and inline code are styled. */
  children: ReactNode;
  /** Shows a caret after the text while it streams in */
  streaming?: boolean;
  /** Actions under the message, such as a CopyButton. Hidden while streaming. */
  actions?: ReactNode;
  className?: string;
};

/** What the agent wrote: plain text on the page, no bubble. */
export function AgentMessage({ children, streaming, actions, className }: AgentMessageProps) {
  return (
    <div className={cx("bui bui-agent", className)}>
      <Css id="message">{css}</Css>
      <div className="bui-prose" dir="auto" data-streaming={streaming || undefined}>{children}</div>
      {actions && !streaming && <div className="bui-agent__actions">{actions}</div>}
    </div>
  );
}

/** A file reference. Render it inside a list. */
export function FileChip({ path, icon, action }: { path: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <li className="bui-chip">
      <Css id="message">{css}</Css>
      {icon ?? <FileIcon />}
      <Path path={path} />
      {action}
    </li>
  );
}

const css = `
.bui-user { display: grid; justify-items: end; gap: 6px; }
.bui-user__bubble { max-width: min(85%, 60ch); padding: 9px 13px; border-radius: 14px 14px 4px 14px; background: var(--aui-bubble); font-size: 14px; line-height: 21px; white-space: pre-wrap; overflow-wrap: anywhere; }
.bui-chips { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; max-width: 100%; }
.bui-chip { display: inline-flex; align-items: center; gap: 5px; min-width: 0; max-width: 260px; height: 24px; padding: 0 7px; border-radius: var(--aui-radius); background: var(--aui-surface); box-shadow: var(--aui-shadow-card); }
.bui-chip > svg { color: var(--aui-tertiary); }
.bui-chip > button { display: grid; flex: none; place-items: center; width: 18px; height: 18px; margin-right: -4px; border-radius: 4px; color: var(--aui-tertiary); }
.bui-chip > button:hover { background: var(--aui-subtle); color: var(--aui-ink); }
.bui-agent__actions { display: flex; gap: 2px; margin: 4px 0 0 -5px; }
.bui-prose { max-width: 72ch; font-size: 14px; line-height: 22px; overflow-wrap: anywhere; }
.bui-prose > * + * { margin-top: 10px; }
.bui-prose :is(h1, h2, h3, h4) { margin-bottom: 0; font-size: 14px; font-weight: 600; line-height: 22px; }
.bui-prose > * + :is(h1, h2, h3, h4) { margin-top: 18px; }
.bui-prose :is(ul, ol) { padding-inline-start: 20px; }
.bui-prose ul { list-style: disc; }
.bui-prose ol { list-style: decimal; }
.bui-prose li + li { margin-top: 4px; }
.bui-prose li::marker { color: var(--aui-tertiary); }
.bui-prose a { color: var(--aui-info); text-underline-offset: 2px; }
.bui-prose strong { font-weight: 600; }
.bui-prose :not(pre) > code { padding: 1px 4px; border-radius: 4px; background: var(--aui-subtle); font-size: 12.5px; }
.bui-prose table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; font-size: 13px; }
.bui-prose :is(th, td) { padding: 6px 12px 6px 0; border-bottom: 1px solid var(--aui-border); text-align: start; }
.bui-prose th { font-weight: 500; color: var(--aui-muted); }
.bui-prose[data-streaming] > :last-child::after {
  content: ""; display: inline-block; width: 7px; height: 14px; margin-inline-start: 3px; border-radius: 1.5px; background: var(--aui-blue); vertical-align: -2px;
  animation: bui-caret 1s steps(2, jump-none) infinite;
}
@keyframes bui-caret { from { opacity: 1; } to { opacity: 0.15; } }
`;
