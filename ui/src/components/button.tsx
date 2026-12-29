import type { ComponentPropsWithRef, ReactNode } from "react";
import { Css, cx, Shimmer, StatusIcon } from "../lib";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  /** primary: a dark chip · secondary: white with a hairline · ghost: text only · destructive: light red */
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  /** 24, 28 or 32px high. Taller on touch screens. */
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  iconRight?: ReactNode;
  /** Shows a spinner and blocks clicks */
  loading?: boolean;
};

export function Button({ variant = "secondary", size = "md", icon, iconRight, loading, children, className, onClick, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cx("bui bui-btn", className)}
      data-variant={variant}
      data-size={size}
      data-icon-only={children == null || undefined}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={(event) => (loading ? event.preventDefault() : onClick?.(event))}
    >
      <Css id="button">{css}</Css>
      {loading ? <StatusIcon status="running" /> : icon}
      {children != null && <span className="bui-clip">{loading && typeof children === "string" ? <Shimmer>{children}</Shimmer> : children}</span>}
      {iconRight}
    </button>
  );
}

/** A square button with an icon. `label` is read aloud and shown as the tooltip. */
export function IconButton({ label, children, variant = "ghost", ...rest }: Omit<ButtonProps, "icon" | "iconRight"> & { label: string }) {
  return <Button {...rest} variant={variant} icon={children} aria-label={label} title={label} />;
}

const css = `
.bui-btn {
  --h: 28px; --px: 10px;
  display: inline-flex; flex: none; align-items: center; justify-content: center; gap: 6px;
  height: var(--h); max-width: 100%; padding: 0 var(--px);
  border-radius: var(--aui-radius); color: var(--aui-ink); font-weight: 500; white-space: nowrap; user-select: none;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease, transform 160ms var(--aui-ease);
}
.bui-btn[data-size="sm"] { --h: 24px; --px: 8px; gap: 4px; font-size: 12px; }
.bui-btn[data-size="lg"] { --h: 32px; --px: 12px; }
.bui-btn[data-icon-only] { width: var(--h); padding: 0; }
.bui-btn[data-variant="primary"] { background: var(--aui-primary); color: var(--aui-on-primary); }
.bui-btn[data-variant="secondary"] { background: var(--aui-surface); box-shadow: var(--aui-shadow-card); }
.bui-btn[data-variant="ghost"] { color: var(--aui-muted); }
.bui-btn[data-variant="destructive"] { background: var(--aui-danger-soft); color: var(--aui-danger); }
.bui-btn:active:not(:disabled, [aria-disabled]) { transform: scale(0.97); }
.bui-btn:disabled { opacity: 0.4; cursor: default; }
.bui-btn[aria-disabled] { cursor: default; }
@media (hover: hover) {
  .bui-btn[data-variant="primary"]:hover:not(:disabled) { background: var(--aui-primary-hover); }
  .bui-btn[data-variant="secondary"]:hover:not(:disabled) { box-shadow: var(--aui-shadow-hover); }
  .bui-btn[data-variant="ghost"]:hover:not(:disabled) { background: var(--aui-subtle); color: var(--aui-ink); }
  .bui-btn[data-variant="destructive"]:hover:not(:disabled) { background: color-mix(in srgb, var(--aui-red) 16%, transparent); }
}
@media (pointer: coarse) {
  .bui-btn { --h: 36px; }
  .bui-btn[data-size="sm"] { --h: 32px; }
  .bui-btn[data-size="lg"] { --h: 40px; }
}
`;
