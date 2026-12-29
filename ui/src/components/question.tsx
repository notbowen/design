import { useId, useState } from "react";
import { QuestionIcon } from "../icons";
import { Css, cx, StatusIcon } from "../lib";
import { askCss } from "./approval";
import { Badge } from "./badge";
import { Button } from "./button";

export type QuestionOption = { label: string; description?: string; recommended?: boolean };

export type QuestionProps = {
  question: string;
  options: QuestionOption[];
  /** Allow more than one answer */
  multiple?: boolean;
  /** Offer a field for the person's own answer. On by default. */
  allowOther?: boolean;
  /** Set once answered. The card folds into one line. */
  answer?: string[];
  onAnswer: (answer: string[]) => void;
  className?: string;
};

/** The agent needs a decision to go on: a few options, and room for an answer of your own. */
export function Question({ question, options, multiple, allowOther = true, answer, onAnswer, className }: QuestionProps) {
  const name = useId();
  const [picked, setPicked] = useState<string[]>([]);
  const [other, setOther] = useState("");
  if (answer)
    return (
      <div className={cx("bui bui-asked bui-in", className)} role="status">
        <Css id="ask">{askCss}</Css>
        <StatusIcon status="success" />
        <span className="bui-asked__word bui-clip" title={answer.join(", ")}>{answer.join(", ")}</span>
        <span className="bui-clip" title={question}>{question}</span>
      </div>
    );
  const own = other.trim();
  const result = own ? (multiple ? [...picked, own] : [own]) : picked;
  const toggle = (label: string) => {
    if (multiple) return setPicked(picked.includes(label) ? picked.filter((p) => p !== label) : [...picked, label]);
    setPicked([label]);
    setOther("");
  };
  return (
    <form
      className={cx("bui bui-card bui-ask", className)}
      onSubmit={(event) => {
        event.preventDefault();
        if (result.length) onAnswer(result);
      }}
    >
      <Css id="ask">{askCss}</Css>
      <Css id="question">{css}</Css>
      <div className="bui-ask__head">
        <QuestionIcon size={16} className="bui-question__icon" />
        <h3 id={`${name}-q`}>{question}</h3>
      </div>
      <div className="bui-question__options" role={multiple ? "group" : "radiogroup"} aria-labelledby={`${name}-q`}>
        {options.map((option) => (
          <label key={option.label}>
            <input type={multiple ? "checkbox" : "radio"} name={name} checked={picked.includes(option.label)} onChange={() => toggle(option.label)} />
            <span>
              <span className="bui-question__label">{option.label}</span>
              {option.description && <small>{option.description}</small>}
            </span>
            {option.recommended && <Badge>Recommended</Badge>}
          </label>
        ))}
      </div>
      <div className="bui-question__foot">
        {allowOther && (
          <input
            type="text"
            aria-label="Your own answer"
            placeholder="Something else"
            value={other}
            onChange={(event) => {
              setOther(event.target.value);
              if (!multiple) setPicked([]);
            }}
          />
        )}
        <Button type="submit" variant="primary" disabled={!result.length}>Answer</Button>
      </div>
    </form>
  );
}

const css = `
.bui-question__icon { color: var(--aui-blue); }
.bui-question__options { display: grid; gap: 4px; }
.bui-question__options label { display: flex; align-items: flex-start; gap: 9px; padding: 8px 10px; border-radius: 8px; box-shadow: inset 0 0 0 1px var(--aui-border); cursor: pointer; transition: background-color 140ms ease, box-shadow 140ms ease; }
.bui-question__options label:hover { background: var(--aui-subtle); }
.bui-question__options label:has(:checked) { box-shadow: inset 0 0 0 1px var(--aui-ink); }
.bui-question__options label:has(:focus-visible) { outline: 2px solid var(--aui-focus); outline-offset: 2px; }
.bui-question__options label > span:nth-child(2) { display: grid; flex: 1; min-width: 0; }
.bui-question__options input { width: 14px; height: 14px; margin: 3px 0 0; outline: 0; accent-color: var(--aui-ink); }
.bui-question__label { font-weight: 500; }
.bui-question__options small { color: var(--aui-muted); font-size: 12px; line-height: 17px; }
.bui-question__foot { display: flex; justify-content: flex-end; gap: 6px; }
.bui-question__foot input { flex: 1; min-width: 0; height: 28px; padding: 0 10px; border: 0; border-radius: var(--aui-radius); background: var(--aui-surface); box-shadow: inset 0 0 0 1px var(--aui-border-strong); color: inherit; font: inherit; }
.bui-question__foot input::placeholder { color: var(--aui-placeholder); opacity: 1; }
@media (pointer: coarse) { .bui-question__foot input { height: 36px; font-size: 16px; } }
`;
