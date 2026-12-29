import { useEffect, useRef, type ReactNode } from "react";
import { StopIcon } from "../icons";
import { highlightLine } from "../highlight";
import { CopyButton, Css, cx, StatusIcon, statusWord, Time, useElapsed, type Status } from "../lib";
import { Button } from "./button";

const COLORS = ["", "red", "green", "amber", "blue", "purple", "cyan", ""];

/** Colors, bold and dim from ANSI codes. Every other escape sequence is dropped. */
function ansi(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let color = "";
  let bold = false;
  let dim = false;
  // eslint-disable-next-line no-control-regex
  text.split(/(\x1b\[[\d;?]*[A-Za-z])/).forEach((part, i) => {
    if (i % 2 === 0) {
      if (!part) return;
      const style = { color: color ? `var(--aui-${color})` : dim ? "var(--aui-tertiary)" : undefined, fontWeight: bold ? 600 : undefined };
      out.push(color || bold || dim ? <span key={i} style={style}>{part}</span> : part);
    } else if (part.endsWith("m")) {
      const codes = part.slice(2, -1).split(";").map(Number);
      for (let k = 0; k < codes.length; k++) {
        const n = codes[k]!;
        if (n === 0) [color, bold, dim] = ["", false, false];
        else if (n === 1) bold = true;
        else if (n === 2) dim = true;
        else if (n === 22) bold = dim = false;
        else if (n === 39) color = "";
        else if (n === 38 || n === 48) k += codes[k + 1] === 5 ? 2 : 4;
        else if (n === 90) dim = true;
        else if (n >= 30 && n <= 37) color = COLORS[n - 30]!;
        else if (n >= 91 && n <= 97) color = COLORS[n - 90]!;
      }
    }
  });
  return out;
}

export type TerminalProps = {
  command: string;
  /** Output so far. ANSI colors are kept. */
  output?: string;
  status: Status;
  exitCode?: number;
  /** Folder the command ran in */
  cwd?: string;
  startedAt?: number;
  duration?: number;
  /** Shows a Stop button while running */
  onStop?: () => void;
  /** Height in px before the output scrolls */
  maxHeight?: number;
  className?: string;
};

/** A shell command and its output. Follows the output while it runs, unless you scroll up. */
export function Terminal({ command, output = "", status, exitCode, cwd, startedAt, duration, onStop, maxHeight = 220, className }: TerminalProps) {
  const scroll = useRef<HTMLPreElement>(null);
  const follow = useRef(true);
  const running = status === "running";
  const measured = useElapsed(running, startedAt);
  const ms = running ? measured : (duration ?? measured);
  useEffect(() => {
    if (follow.current && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [output]);
  return (
    <div className={cx("bui bui-term", className)}>
      <Css id="terminal">{css}</Css>
      <div className="bui-term__head">
        <span className="bui-term__prompt" aria-hidden="true">$</span>
        <code>{command.split("\n").map((line, i) => <span key={i}>{highlightLine(line, "sh")}{"\n"}</span>)}</code>
        <CopyButton text={command} label="Copy command" />
      </div>
      {output && (
        <pre
          ref={scroll}
          tabIndex={0}
          aria-label="Output"
          style={{ maxHeight }}
          onScroll={(e) => {
            const el = e.currentTarget;
            follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
          }}
        >
          {ansi(output)}
        </pre>
      )}
      <div className="bui-term__foot">
        <StatusIcon status={status} />
        <span className="bui-term__state">{exitCode != null ? `Exit code ${exitCode}` : statusWord(status)}</span>
        {ms != null && <Time ms={ms} live={running} />}
        {cwd && <code className="bui-clip" title={cwd}>{cwd}</code>}
        {running && onStop && <Button size="sm" icon={<StopIcon />} onClick={onStop}>Stop</Button>}
      </div>
    </div>
  );
}

const css = `
.bui-term { overflow: hidden; border-radius: 8px; background: var(--aui-code); box-shadow: inset 0 0 0 0.5px var(--aui-border-strong); }
.bui-term__head { display: flex; align-items: flex-start; gap: 8px; padding: 5px 5px 5px 12px; }
.bui-term__head > code { flex: 1; min-width: 0; padding: 2px 0; font-weight: 500; line-height: 20px; white-space: pre-wrap; overflow-wrap: anywhere; }
.bui-term__prompt { padding: 2px 0; color: var(--aui-tertiary); font-family: var(--aui-font-mono); font-size: 12px; }
.bui-term > pre { padding: 8px 12px; overflow: auto; border-top: 1px solid var(--aui-border); color: var(--aui-muted); line-height: 19px; white-space: pre-wrap; overflow-wrap: anywhere; scrollbar-width: thin; }
.bui-term > pre:focus-visible { outline-offset: -2px; }
.bui-term__foot { display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 5px 0 12px; border-top: 1px solid var(--aui-border); font-size: 12px; }
.bui-term__state { color: var(--aui-muted); }
.bui-term__foot > code { margin-left: auto; padding-right: 7px; color: var(--aui-tertiary); }
.bui-term__foot > .bui-btn { margin-left: auto; }
.bui-term__foot > code + .bui-btn { margin-left: 0; }
`;
