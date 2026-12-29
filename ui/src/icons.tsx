import type { ReactNode, SVGProps } from "react";

/* 16px outline icons with a 1.4px stroke. They take the text color and are decorative by default. */

export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function make(body: ReactNode) {
  return function Icon({ size = 14, ...rest }: IconProps) {
    return (
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...rest}
      >
        {body}
      </svg>
    );
  };
}

export const ChevronIcon = make(<path d="M4.5 6.25 8 9.75l3.5-3.5" />);
export const CheckIcon = make(<path d="M3.5 8.4 6.6 11.3 12.5 4.9" />);
export const CloseIcon = make(<path d="m4.25 4.25 7.5 7.5m0-7.5-7.5 7.5" />);
export const PlusIcon = make(<path d="M8 3v10M3 8h10" />);
export const ArrowUpIcon = make(<path d="M8 13V3.25M3.75 7.5 8 3.25l4.25 4.25" />);
export const StopIcon = make(<rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor" stroke="none" />);
export const CopyIcon = make(
  <>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.75" />
    <path d="M10.5 5.5V4.25a1.75 1.75 0 0 0-1.75-1.75h-4.5A1.75 1.75 0 0 0 2.5 4.25v4.5c0 .97.78 1.75 1.75 1.75H5.5" />
  </>,
);
export const RetryIcon = make(<path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.77M2.5 2.5v2.75h2.75" />);
export const UndoIcon = make(<path d="M5.5 3 2.75 5.75 5.5 8.5M3 5.75h6.25a3.5 3.5 0 0 1 0 7H6" />);
export const FileIcon = make(<path d="M9 2.25H4.75c-.7 0-1.25.55-1.25 1.25v9c0 .7.55 1.25 1.25 1.25h6.5c.7 0 1.25-.55 1.25-1.25V5.75L9 2.25Zm0 0v3.5h3.5" />);
export const EditIcon = make(<path d="m10.4 3.1 2.5 2.5-7.3 7.3-3.1.6.6-3.1 7.3-7.3ZM8.75 4.75l2.5 2.5" />);
export const SearchIcon = make(<path d="M7.1 11.7a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2ZM10.4 10.4l3.1 3.1" />);
export const TerminalIcon = make(<path d="m3.25 4.5 3.5 3.5-3.5 3.5M8.5 11.75h4.25" />);
export const WrenchIcon = make(<path d="M10.2 2.4a3.5 3.5 0 0 0-4.3 4.6L2.6 10.3a1.4 1.4 0 0 0 2 2L7.9 9a3.5 3.5 0 0 0 4.6-4.3l-2 2-1.6-.4-.4-1.6 1.7-2.3Z" />);
export const GlobeIcon = make(<path d="M8 13.75a5.75 5.75 0 1 0 0-11.5 5.75 5.75 0 0 0 0 11.5ZM2.25 8h11.5M8 2.25c1.6 1.5 2.4 3.5 2.4 5.75S9.6 12.25 8 13.75C6.4 12.25 5.6 10.25 5.6 8S6.4 3.75 8 2.25Z" />);
export const ThinkIcon = make(<path d="M8 2.25v2.5M8 11.25v2.5M2.25 8h2.5M11.25 8h2.5M3.93 3.93l1.77 1.77M10.3 10.3l1.77 1.77M3.93 12.07l1.77-1.77M10.3 5.7l1.77-1.77" />);
export const AgentIcon = make(<path d="M8 2.25 9.45 6.55 13.75 8 9.45 9.45 8 13.75 6.55 9.45 2.25 8 6.55 6.55 8 2.25Z" />);
export const BranchIcon = make(
  <>
    <circle cx="4.5" cy="3.75" r="1.5" />
    <circle cx="4.5" cy="12.25" r="1.5" />
    <circle cx="11.5" cy="5.25" r="1.5" />
    <path d="M4.5 5.25v5.5M11.5 6.75c0 2.25-2.25 2.75-4.25 2.9-1.5.1-2.75.35-2.75 1.1" />
  </>,
);
export const FlagIcon = make(<path d="M4 13.75V2.75M4 3.25h7.75L10 6l1.75 2.75H4" />);
export const ListIcon = make(<path d="M6.25 4h7M6.25 8h7M6.25 12h7M2.75 4h.01M2.75 8h.01M2.75 12h.01" />);
export const ShieldIcon = make(<path d="M8 2.25 3.25 4v3.75c0 3 2 5 4.75 6 2.75-1 4.75-3 4.75-6V4L8 2.25Z" />);
export const QuestionIcon = make(<path d="M8 13.75a5.75 5.75 0 1 0 0-11.5 5.75 5.75 0 0 0 0 11.5ZM6.4 6.4a1.65 1.65 0 1 1 2.5 1.4c-.6.35-.9.7-.9 1.3M8 11.15v.01" />);
export const PaperclipIcon = make(<path d="m12.75 7.4-4.9 4.9a3 3 0 0 1-4.25-4.25l5.1-5.1a2 2 0 0 1 2.85 2.85l-5 5a1 1 0 0 1-1.45-1.45l4.5-4.5" />);
