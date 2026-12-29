import type { ReactNode } from "react";
import { FlagIcon, UndoIcon } from "../icons";
import { Css, cx } from "../lib";
import { Button } from "./button";

/** A line across the thread: a saved state to go back to, or a note such as "Context compacted". */
export function Checkpoint({ label, icon, onRestore, className }: { label: string; icon?: ReactNode; onRestore?: () => void; className?: string }) {
  return (
    <div className={cx("bui bui-checkpoint", className)}>
      <Css id="checkpoint">{css}</Css>
      {icon ?? <FlagIcon size={12} />}
      <span className="bui-clip">{label}</span>
      <hr />
      {onRestore && <Button variant="ghost" size="sm" icon={<UndoIcon />} onClick={onRestore}>Restore</Button>}
    </div>
  );
}

const css = `
.bui-checkpoint { display: flex; align-items: center; gap: 6px; min-height: 24px; color: var(--aui-tertiary); font-size: 12px; }
.bui-checkpoint hr { flex: 1; min-width: 16px; margin: 0 0 0 4px; border: 0; border-top: 1px solid var(--aui-border); }
`;
