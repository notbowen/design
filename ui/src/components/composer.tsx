import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUpIcon, CloseIcon, StopIcon } from "../icons";
import { Css, cx, useControlled } from "../lib";
import { IconButton } from "./button";
import { FileChip } from "./message";
import { menuCss } from "./picker";

export type ComposerItem = { value: string; description?: string; icon?: ReactNode };

export type ComposerProps = {
  value?: string;
  onChange?: (value: string) => void;
  /** Called with the trimmed text. While the agent runs, the host decides whether to queue it or steer with it. */
  onSubmit: (text: string) => void;
  /** The agent is working: the button stops it while the field is empty */
  running?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Paths attached to the next message */
  files?: string[];
  onRemoveFile?: (path: string) => void;
  /** Slash commands, offered when the message starts with "/" */
  commands?: ComposerItem[];
  /** Files and symbols, offered after "@" */
  mentions?: ComposerItem[];
  /** Left side of the bottom row: Pickers for mode and model, an attach button */
  tools?: ReactNode;
  /** Right side, before the send button: a ContextRing, for example */
  status?: ReactNode;
  className?: string;
};

/** The prompt field: grows with the text, completes "/" commands and "@" files, and sends or stops. */
export function Composer({ value, onChange, onSubmit, running, onStop, placeholder = "Ask for a change, or type / for commands", files = [], onRemoveFile, commands = [], mentions = [], tools, status, className }: ComposerProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useControlled(value, "", onChange);
  const [caret, setCaret] = useState(0);
  const [active, setActive] = useState(0);
  const [closed, setClosed] = useState(false);

  // The word being completed: "/" only at the very start, "@" at the start of any word
  const before = text.slice(0, caret);
  const match = /^(\/)(\S*)$/.exec(before) ?? /(?:^|\s)(@)(\S*)$/.exec(before);
  const query = match?.[2]?.toLowerCase() ?? "";
  const items = match && !closed ? (match[1] === "/" ? commands : mentions).filter((i) => i.value.toLowerCase().includes(query)).slice(0, 8) : [];
  const open = items.length > 0;
  const index = Math.min(active, items.length - 1);

  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "0";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [text]);

  const update = (next: string, at: number) => {
    setText(next);
    setCaret(at);
    setActive(0);
    setClosed(false);
  };
  const complete = (item: ComposerItem) => {
    const start = caret - match![2]!.length;
    const next = `${text.slice(0, start)}${item.value} `;
    update(next + text.slice(caret), next.length);
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(next.length, next.length);
    });
  };
  const submit = () => {
    const message = text.trim();
    if (!message) return;
    onSubmit(message);
    update("", 0);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    // Enter confirms a word while typing Japanese, Chinese or Korean
    if (event.nativeEvent.isComposing) return;
    if (open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setActive((index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
    } else if (open && (event.key === "Enter" || event.key === "Tab") && !event.shiftKey) {
      event.preventDefault();
      complete(items[index]!);
    } else if (open && event.key === "Escape") {
      event.stopPropagation();
      setClosed(true);
    } else if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  const stopping = running && !text.trim() && onStop;
  return (
    <div className={cx("bui bui-card bui-composer", className)} onClick={(e) => e.target === e.currentTarget && field.current?.focus()}>
      <Css id="menu">{menuCss}</Css>
      <Css id="composer">{css}</Css>
      {open && (
        <ul className="bui-menu bui-composer__menu" role="listbox" id={`${id}-menu`} aria-label={match![1] === "/" ? "Commands" : "Files"} data-side="top" data-align="start" onPointerDown={(e) => e.preventDefault()}>
          {items.map((item, i) => (
            <li key={item.value} id={`${id}-${i}`} role="option" aria-selected={i === index} data-active={i === index || undefined} onPointerMove={() => setActive(i)} onClick={() => complete(item)}>
              {item.icon}
              <code>{match![1]}{item.value}</code>
              {item.description && <span className="bui-clip bui-composer__hint">{item.description}</span>}
            </li>
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <ul className="bui-chips bui-composer__files">
          {files.map((path) => (
            <FileChip
              key={path}
              path={path}
              action={onRemoveFile && <button type="button" aria-label={`Remove ${path}`} onClick={() => onRemoveFile(path)}><CloseIcon size={12} /></button>}
            />
          ))}
        </ul>
      )}
      <textarea
        ref={field}
        rows={1}
        dir="auto"
        value={text}
        placeholder={placeholder}
        aria-label="Message"
        aria-autocomplete="list"
        aria-controls={open ? `${id}-menu` : undefined}
        aria-activedescendant={open ? `${id}-${index}` : undefined}
        onChange={(e) => update(e.target.value, e.target.selectionStart)}
        onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
        onBlur={() => setClosed(true)}
        onFocus={() => setClosed(false)}
        onKeyDown={onKeyDown}
      />
      <div className="bui-composer__row">
        <div className="bui-composer__tools">{tools}</div>
        {status}
        {stopping ? (
          <IconButton variant="primary" label="Stop the agent" onClick={onStop}><StopIcon /></IconButton>
        ) : (
          <IconButton variant="primary" label={running ? "Send while the agent works" : "Send"} disabled={!text.trim()} onClick={submit}><ArrowUpIcon /></IconButton>
        )}
      </div>
    </div>
  );
}

const css = `
.bui-composer { position: relative; border-radius: 12px; transition: box-shadow 140ms ease; }
.bui-composer:has(textarea:focus) { box-shadow: 0 0 0 1px var(--aui-border-strong), var(--aui-shadow-hover); }
.bui-composer textarea { display: block; width: 100%; margin: 0; padding: 12px 14px 4px; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-size: 14px; line-height: 21px; resize: none; scrollbar-width: thin; }
.bui-composer textarea::placeholder { color: var(--aui-placeholder); opacity: 1; }
.bui-composer__files { padding: 10px 10px 0; }
.bui-composer__row { display: flex; align-items: center; gap: 6px; padding: 6px; }
.bui-composer__tools { display: flex; flex: 1; flex-wrap: wrap; align-items: center; gap: 2px; min-width: 0; }
.bui-composer__menu { width: 100%; max-width: 440px; }
.bui-composer__menu code { flex: none; max-width: 60%; overflow: hidden; font-weight: 500; text-overflow: ellipsis; }
.bui-composer__hint { color: var(--aui-tertiary); }
@media (pointer: coarse) { .bui-composer textarea { font-size: 16px; } }
`;
