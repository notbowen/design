import { useId, useMemo, type ReactNode } from "react";
import { CheckIcon, CloseIcon } from "../icons";
import { highlightLine, langOf } from "../highlight";
import { Chevron, Css, cx, DiffCount, Fold, Path, useControlled } from "../lib";
import { Badge } from "./badge";
import { IconButton } from "./button";

export type DiffRow = { type: "add" | "del" | "same" | "hunk"; text: string; oldNo?: number; newNo?: number; mark?: [number, number] };

/** The part of two similar lines that differs, or nothing when they have too little in common. */
function changed(a: string, b: string): [[number, number], [number, number]] | undefined {
  const min = Math.min(a.length, b.length);
  let start = 0;
  while (start < min && a[start] === b[start]) start++;
  let end = 0;
  while (end < min - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  const common = a.slice(0, start).trim().length + a.slice(a.length - end).trim().length;
  if (common < Math.max(a.trim().length, b.trim().length) * 0.4) return;
  return [[start, a.length - end], [start, b.length - end]];
}

/** Reads the hunks of a unified diff, as printed by `git diff`. */
export function parsePatch(patch: string): DiffRow[] {
  const rows: DiffRow[] = [];
  let oldNo = 0;
  let newNo = 0;
  let inHunk = false;
  for (const line of patch.replace(/\n$/, "").split("\n")) {
    const head = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@ ?(.*)/.exec(line);
    if (head) {
      oldNo = Number(head[1]);
      newNo = Number(head[2]);
      inHunk = true;
      rows.push({ type: "hunk", text: head[3]!, oldNo, newNo });
    } else if (line.startsWith("diff --git ")) inHunk = false;
    else if (!inHunk || line.startsWith("\\")) continue;
    else if (line[0] === "+") rows.push({ type: "add", text: line.slice(1), newNo: newNo++ });
    else if (line[0] === "-") rows.push({ type: "del", text: line.slice(1), oldNo: oldNo++ });
    else rows.push({ type: "same", text: line.slice(1), oldNo: oldNo++, newNo: newNo++ });
  }
  // Pair each run of removed lines with the added lines right after it
  for (let i = 0; i < rows.length; i++) {
    if (rows[i]!.type !== "del") continue;
    let dels = i;
    while (rows[dels]?.type === "del") dels++;
    let adds = dels;
    while (rows[adds]?.type === "add") adds++;
    for (let k = 0; k < Math.min(dels - i, adds - dels); k++) {
      const a = rows[i + k]!;
      const b = rows[dels + k]!;
      const marks = changed(a.text, b.text);
      if (marks) [a.mark, b.mark] = marks;
    }
    i = adds - 1;
  }
  return rows;
}

export type DiffProps = {
  path: string;
  /** A unified diff for this one file */
  patch: string;
  /** Shown as a tag when the file is not simply edited */
  change?: "added" | "deleted" | "renamed";
  /** Adds Accept and Reject buttons to the header */
  onDecide?: (decision: "accepted" | "rejected") => void;
  decision?: "accepted" | "rejected";
  /** More actions for the header */
  actions?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/** One file's changes, with syntax colors and the changed words marked. */
export function Diff({ path, patch, change, onDecide, decision, actions, defaultOpen = true, open: openProp, onOpenChange, className }: DiffProps) {
  const id = useId();
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const rows = useMemo(() => parsePatch(patch), [patch]);
  const count = (type: DiffRow["type"]) => rows.filter((r) => r.type === type).length;
  const lang = langOf(path);
  return (
    <section className={cx("bui bui-card bui-diff", className)} aria-label={`Changes in ${path}`} data-decision={decision}>
      <Css id="diff">{css}</Css>
      <header>
        <button type="button" className="bui-diff__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <Path path={path} />
          {change && <Badge>{change}</Badge>}
          <DiffCount added={count("add")} removed={count("del")} />
          <Chevron />
        </button>
        {actions}
        {decision ? (
          <Badge tone={decision === "accepted" ? "success" : "danger"} icon={decision === "accepted" ? <CheckIcon /> : <CloseIcon />}>
            {decision === "accepted" ? "Accepted" : "Rejected"}
          </Badge>
        ) : (
          onDecide && (
            <>
              <IconButton size="sm" label={`Reject changes in ${path}`} onClick={() => onDecide("rejected")}><CloseIcon /></IconButton>
              <IconButton size="sm" label={`Accept changes in ${path}`} onClick={() => onDecide("accepted")}><CheckIcon /></IconButton>
            </>
          )
        )}
      </header>
      <Fold open={open} id={id}>
        <div className="bui-diff__scroll" tabIndex={0} role="group" aria-label="Diff">
          <table>
            <thead className="bui-sr"><tr><th>Old line</th><th>New line</th><th>Change</th></tr></thead>
            <tbody>
              {rows.map((row, i) =>
                row.type === "hunk" ? (
                  <tr key={i} data-type="hunk"><td colSpan={3}>{`Line ${row.newNo}`}{row.text && <span>{row.text}</span>}</td></tr>
                ) : (
                  <tr key={i} data-type={row.type}>
                    <td>{row.oldNo}</td>
                    <td>{row.newNo}</td>
                    <td>
                      <span className="bui-diff__sign">{{ add: "+", del: "−", same: " " }[row.type]}</span>
                      {highlightLine(row.text, lang, row.mark)}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </Fold>
    </section>
  );
}

const css = `
.bui-diff { overflow: hidden; }
.bui-diff > header { display: flex; align-items: center; gap: 2px; min-height: 36px; padding: 0 8px 0 4px; }
.bui-diff__toggle { display: flex; flex: 1; align-items: center; gap: 8px; min-width: 0; min-height: 28px; padding: 0 8px; border-radius: var(--aui-radius); font-weight: 500; }
.bui-diff__toggle:focus-visible { outline-offset: -2px; }
.bui-diff[data-decision="rejected"] .bui-diff__scroll { opacity: 0.5; }
.bui-diff > .bui-fold > div { margin: 0; padding: 0; }
.bui-diff__scroll { overflow-x: auto; border-top: 1px solid var(--aui-border); scrollbar-width: thin; }
.bui-diff__scroll:focus-visible { outline-offset: -2px; }
.bui-diff table { width: 100%; border-collapse: collapse; font-family: var(--aui-font-mono); font-size: 12px; line-height: 20px; }
.bui-diff td { padding: 0; white-space: pre; tab-size: 2; }
.bui-diff td:nth-child(-n+2):not([colspan]) { width: 1%; min-width: 34px; padding: 0 6px 0 10px; color: var(--aui-tertiary); text-align: end; user-select: none; }
.bui-diff td:nth-child(3) { padding-right: 16px; }
.bui-diff__sign { display: inline-block; width: 20px; padding-left: 6px; color: var(--aui-tertiary); user-select: none; }
.bui-diff tr[data-type="add"] { background: var(--aui-add); }
.bui-diff tr[data-type="del"] { background: var(--aui-del); }
.bui-diff tr[data-type="add"] .bui-diff__sign { color: var(--aui-success); }
.bui-diff tr[data-type="del"] .bui-diff__sign { color: var(--aui-danger); }
.bui-diff mark { border-radius: 3px; background: var(--aui-add-strong); color: inherit; }
.bui-diff tr[data-type="del"] mark { background: var(--aui-del-strong); }
.bui-diff tr[data-type="hunk"] td { padding: 3px 12px; background: var(--aui-subtle); color: var(--aui-tertiary); }
.bui-diff tr[data-type="hunk"] td > span { margin-left: 12px; }
`;
