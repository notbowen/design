import { useState, type CSSProperties, type ReactNode } from "react";
import { highlightLine, langOf } from "../highlight";
import { CopyButton, Css, cx, Path } from "../lib";
import { Button } from "./button";

export type CodeBlockProps = {
  code: string;
  /** "ts", "py", "sh" and so on. Taken from the file name when left out. */
  lang?: string;
  path?: string;
  /** Number of the first line. Set it to show line numbers. */
  startLine?: number;
  /** Line numbers to tint */
  marked?: number[];
  /** Lines shown before "Show all" */
  maxLines?: number;
  /** Already highlighted lines, e.g. from Shiki. `code` is still used for copying. */
  children?: ReactNode;
  className?: string;
};

export function CodeBlock({ code, path, lang = path && langOf(path), startLine, marked, maxLines = 24, children, className }: CodeBlockProps) {
  const [all, setAll] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const long = children == null && lines.length > maxLines + 3;
  const shown = long && !all ? lines.slice(0, maxLines) : lines;
  const first = startLine ?? 1;
  const width = { "--digits": String(first + lines.length).length } as CSSProperties;
  return (
    <div className={cx("bui bui-code", className)}>
      <Css id="code">{css}</Css>
      <div className="bui-code__head">
        {path ? <Path path={path} /> : <span className="bui-num">{lang ?? "text"}</span>}
        <CopyButton text={code} label="Copy code" />
      </div>
      <pre tabIndex={0} aria-label={path ?? "Code"} style={width}>
        <code>
          {children ??
            shown.map((line, i) => (
              <span className="bui-code__line" key={i} data-marked={marked?.includes(first + i) || undefined}>
                {startLine != null && <span className="bui-code__no" aria-hidden="true">{first + i}</span>}
                <span>{highlightLine(line, lang)}{"\n"}</span>
              </span>
            ))}
        </code>
      </pre>
      {long && (
        <Button variant="ghost" size="sm" className="bui-code__more" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Show less" : `Show all ${lines.length} lines`}
        </Button>
      )}
    </div>
  );
}

const css = `
.bui-code { overflow: hidden; border-radius: 8px; background: var(--aui-code); box-shadow: inset 0 0 0 0.5px var(--aui-border-strong); }
.bui-code__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 32px; padding: 0 5px 0 12px; border-bottom: 1px solid var(--aui-border); }
.bui-code pre { padding: 8px 0; overflow-x: auto; line-height: 19px; tab-size: 2; scrollbar-width: thin; }
.bui-code pre:focus-visible { outline-offset: -2px; }
.bui-code pre > code { display: block; width: max-content; min-width: 100%; }
.bui-code__line { display: flex; padding: 0 12px; white-space: pre; }
.bui-code__line[data-marked] { background: var(--aui-info-soft); }
.bui-code__no { flex: none; width: calc(var(--digits) * 1ch); margin-right: 14px; color: var(--aui-tertiary); text-align: end; user-select: none; }
.bui-code__more { margin: 0 0 6px 5px; }
`;
