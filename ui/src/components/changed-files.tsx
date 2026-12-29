import type { ReactNode } from "react";
import { UndoIcon } from "../icons";
import { Css, cx, DiffCount, Path } from "../lib";
import { IconButton } from "./button";

export type ChangedFile = { path: string; added: number; removed: number; change?: "modified" | "added" | "deleted" | "renamed" };

export type ChangedFilesProps = {
  files: ChangedFile[];
  selected?: string;
  onSelect?: (path: string) => void;
  /** Adds an undo button to each row */
  onUndo?: (path: string) => void;
  /** Buttons under the list, such as "Commit" */
  actions?: ReactNode;
  className?: string;
};

const LETTER = { modified: "M", added: "A", deleted: "D", renamed: "R" };

/** Every file the agent changed in this session. */
export function ChangedFiles({ files, selected, onSelect, onUndo, actions, className }: ChangedFilesProps) {
  const sum = (key: "added" | "removed") => files.reduce((n, f) => n + f[key], 0);
  return (
    <section className={cx("bui bui-card bui-files", className)} aria-label="Changed files">
      <Css id="files">{css}</Css>
      <header>
        <h3>{files.length === 0 ? "No changes yet" : `${files.length} ${files.length === 1 ? "file" : "files"} changed`}</h3>
        <DiffCount added={sum("added")} removed={sum("removed")} />
      </header>
      {files.length > 0 && (
        <ul>
          {files.map(({ path, added, removed, change = "modified" }) => {
            const row = (
              <>
                <span className="bui-files__letter" data-change={change} title={change}>{LETTER[change]}</span>
                <Path path={path} />
                <DiffCount added={added} removed={removed} />
              </>
            );
            return (
              <li key={path} data-selected={path === selected || undefined}>
                {onSelect ? <button type="button" className="bui-files__row" aria-current={path === selected || undefined} onClick={() => onSelect(path)}>{row}</button> : <div className="bui-files__row">{row}</div>}
                {onUndo && <IconButton size="sm" label={`Undo changes in ${path}`} onClick={() => onUndo(path)}><UndoIcon /></IconButton>}
              </li>
            );
          })}
        </ul>
      )}
      {actions && files.length > 0 && <footer>{actions}</footer>}
    </section>
  );
}

const css = `
.bui-files header { display: flex; align-items: center; justify-content: space-between; min-height: 38px; padding: 0 14px; }
.bui-files h3 { font-size: 13px; font-weight: 500; }
.bui-files ul { padding: 0 6px 6px; }
.bui-files li { display: flex; align-items: center; gap: 2px; padding-right: 2px; border-radius: var(--aui-radius); }
.bui-files li:hover, .bui-files li[data-selected] { background: var(--aui-subtle); }
.bui-files__row { display: flex; flex: 1; align-items: center; gap: 8px; min-width: 0; min-height: 30px; padding: 0 8px; border-radius: var(--aui-radius); }
.bui-files__row > .bui-path { flex: 1; }
.bui-files__letter { width: 1ch; color: var(--aui-warning); font-family: var(--aui-font-mono); font-size: 12px; font-weight: 600; }
.bui-files__letter[data-change="added"] { color: var(--aui-success); }
.bui-files__letter[data-change="deleted"] { color: var(--aui-danger); }
.bui-files__letter[data-change="renamed"] { color: var(--aui-info); }
.bui-files footer { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px; border-top: 1px solid var(--aui-border); }
@media (pointer: coarse) { .bui-files__row { min-height: 44px; } }
`;
