import type { ReactNode } from "react";

/*
 * A small line-by-line highlighter: enough color to scan code, without a parser.
 * Strings and comments that span lines are colored only on lines that hold their quotes or marks.
 * Swap it for Shiki by passing highlighted nodes to CodeBlock's `children`.
 */

const WORDS: Record<string, string> = {
  js: "as async await break case catch class const continue default delete do else enum export extends false finally for from function if implements import in instanceof interface let new null of return static super switch this throw true try type typeof undefined var void while yield",
  py: "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return self True try while with yield",
  sh: "if then else fi for do done case esac while in function export local return set",
  go: "break case chan const continue default defer else fallthrough false for func go goto if import interface map nil package range return select struct switch true type var",
  rs: "as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while",
};
const FAMILY: Record<string, string> = {
  ts: "js", tsx: "js", js: "js", jsx: "js", mjs: "js", json: "js", py: "py", python: "py",
  sh: "sh", bash: "sh", zsh: "sh", yaml: "sh", yml: "sh", toml: "sh", go: "go", rs: "rs", rust: "rs",
};
const cache = new Map<string, { re: RegExp; words: Set<string> }>();

function grammar(family: string) {
  let g = cache.get(family);
  if (!g) {
    const comment = family === "py" || family === "sh" ? "(?:^|(?<=\\s))#.*" : "\\/\\/.*|\\/\\*.*?(?:\\*\\/|$)";
    g = {
      re: new RegExp(`(${comment})|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)|\\b(\\d[\\d_.]*)\\b|([A-Za-z_$][\\w$]*)(?=(\\s*\\())?`, "g"),
      words: new Set(WORDS[family]!.split(" ")),
    };
    cache.set(family, g);
  }
  return g;
}

export const langOf = (path: string) => path.slice(path.lastIndexOf(".") + 1).toLowerCase();

type Piece = { text: string; color?: string };

function pieces(line: string, lang?: string): Piece[] {
  const family = lang && FAMILY[lang];
  if (!family) return [{ text: line }];
  const { re, words } = grammar(family);
  const out: Piece[] = [];
  let last = 0;
  for (const m of line.matchAll(re)) {
    const color = m[1] ? "comment" : m[2] ? "string" : m[3] ? "number" : words.has(m[4]!) ? "keyword" : m[5] ? "function" : undefined;
    if (!color) continue;
    if (m.index > last) out.push({ text: line.slice(last, m.index) });
    out.push({ text: m[0], color });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last) });
  return out;
}

/** One line of code as colored spans. `mark` wraps a character range, for the changed part of a diff line. */
export function highlightLine(line: string, lang?: string, mark?: [number, number]): ReactNode {
  const out: ReactNode[] = [];
  let at = 0;
  for (const { text, color } of pieces(line, lang)) {
    const end = at + text.length;
    const cuts = mark ? [at, ...mark.filter((c) => c > at && c < end), end] : [at, end];
    for (let i = 0; i < cuts.length - 1; i++) {
      const from = cuts[i]!;
      const part = line.slice(from, cuts[i + 1]);
      const marked = mark && from >= mark[0] && from < mark[1];
      const style = color ? { color: `var(--aui-syn-${color})` } : undefined;
      out.push(marked ? <mark key={from} style={style}>{part}</mark> : style ? <span key={from} style={style}>{part}</span> : part);
    }
    at = end;
  }
  return out;
}
