import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CheckIcon } from "../icons";
import { Chevron, Css, cx } from "../lib";

export type PickerOption = { value: string; label: string; description?: string; icon?: ReactNode; /** Short text on the right, e.g. "200k" */ hint?: string };

export type PickerProps = {
  /** What is being picked, for screen readers: "Model" */
  label: string;
  options: PickerOption[];
  value: string;
  onChange: (value: string) => void;
  /** Which side the menu opens to */
  side?: "top" | "bottom";
  align?: "start" | "end";
  className?: string;
};

/** A compact select for the model, the permission mode or the reasoning effort. */
export function Picker({ label, options, value, onChange, side = "bottom", align = "start", className }: PickerProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) {
      event.preventDefault();
      if (open) setActive((active + step + options.length) % options.length);
      else show();
    } else if (open && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      pick(active);
    } else if (open && (event.key === "Home" || event.key === "End")) {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : options.length - 1);
    } else if (open && event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className={cx("bui bui-picker", className)} ref={root}>
      <Css id="menu">{menuCss}</Css>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        {current?.icon}
        <span className="bui-clip">{current?.label ?? label}</span>
        <Chevron />
      </button>
      {open && (
        <ul className="bui-menu" role="listbox" id={`${id}-list`} aria-label={label} data-side={side} data-align={align} onPointerDown={(e) => e.preventDefault()}>
          {options.map((option, i) => (
            <li
              key={option.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={option.value === value}
              data-active={i === active || undefined}
              onPointerMove={() => setActive(i)}
              onClick={() => pick(i)}
            >
              {option.icon}
              <span className="bui-menu__text">
                <span>{option.label}</span>
                {option.description && <small>{option.description}</small>}
              </span>
              {option.hint && <span className="bui-num">{option.hint}</span>}
              {option.value === value ? <CheckIcon /> : <span className="bui-menu__gap" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Shared by Picker and the Composer's command menu */
export const menuCss = `
.bui-picker { position: relative; display: inline-flex; max-width: 100%; }
.bui-picker > button {
  display: inline-flex; align-items: center; gap: 5px; min-width: 0; height: 28px; padding: 0 7px;
  border-radius: var(--aui-radius); color: var(--aui-muted); font-weight: 500; transition: background-color 140ms ease, color 140ms ease;
}
.bui-picker > button:hover, .bui-picker > button[aria-expanded="true"] { background: var(--aui-subtle); color: var(--aui-ink); }
.bui-menu {
  position: absolute; z-index: 30; width: max-content; min-width: 200px; max-width: min(320px, calc(100vw - 32px)); max-height: 320px;
  padding: 4px; overflow-y: auto; border-radius: var(--aui-radius-lg); background: var(--aui-overlay); box-shadow: var(--aui-shadow-popover);
  animation: bui-menu-in 200ms var(--aui-ease);
}
.bui-menu[data-side="bottom"] { top: calc(100% + 6px); transform-origin: top; }
.bui-menu[data-side="top"] { bottom: calc(100% + 6px); transform-origin: bottom; }
.bui-menu[data-align="start"] { left: 0; }
.bui-menu[data-align="end"] { right: 0; }
.bui-menu > li { display: flex; align-items: center; gap: 8px; min-height: 30px; padding: 5px 8px; border-radius: var(--aui-radius); cursor: pointer; }
.bui-menu > li[data-active] { background: var(--aui-subtle); }
.bui-menu > li > svg { color: var(--aui-tertiary); }
.bui-menu__text { display: grid; flex: 1; min-width: 0; font-weight: 500; }
.bui-menu__text small { color: var(--aui-tertiary); font-size: 12px; font-weight: 400; line-height: 16px; }
.bui-menu__gap { width: 14px; }
@keyframes bui-menu-in { from { opacity: 0; transform: scale(0.97); } }
@media (pointer: coarse) { .bui-picker > button { height: 36px; } .bui-menu > li { min-height: 40px; } }
`;
