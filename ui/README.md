# Bownt UI

React components for AI coding harnesses: the thread, tool calls, diffs, approvals, progress and the prompt field.

The look follows the clean style of [affectUI](https://www.affectui.com): white cards with a hairline edge, small text, gray by default, and color only for state. The components here are written for this library and set in Bownt Sans and Bownt Mono from [`../font`](../font).

## Use

Needs React 19. No Tailwind and no other dependencies. The package is not published, so copy `ui/src` or link the folder.

```tsx
import "../font/bownt.css";      // optional: without it the text falls back to Inter or the system font
import "@bownt/ui/styles.css";   // once, for the tokens and base styles
import { Approval, CodeBlock, ToolCall } from "@bownt/ui";

<ToolCall name="Bash" kind="run" summary="npm test" status="running" startedAt={Date.now()} />

<Approval title="Run the tests?" alwaysScope="npm test in this project" decision={decision} onDecide={setDecision}>
  <CodeBlock code="npm test" lang="sh" />
</Approval>
```

The files are TypeScript source, so your bundler has to compile them (Vite and Next.js can).

## Components

| Component | What it shows |
| --- | --- |
| `UserMessage`, `AgentMessage`, `FileChip` | The conversation. `AgentMessage` styles the Markdown you render into it. |
| `Thinking` | The agent's reasoning, folded into one line |
| `Composer` | The prompt field, with `/` commands, `@` files, send and stop |
| `Checkpoint` | A saved state or a note between messages |
| `SessionList` | Sessions for the sidebar |
| `ToolCall`, `ToolGroup` | One tool call in a line, or a run of them |
| `Diff` | One file's changes, from a unified diff |
| `Terminal` | A command, its output and exit code |
| `CodeBlock` | A code snippet |
| `Approval` | Allow once, always allow, or deny |
| `Question` | Options, and a field for your own answer |
| `Plan`, `TaskList` | A plan to approve, and the agent's to-do list |
| `AgentList` | Subagents and what they are doing |
| `ChangedFiles` | Files touched in the session |
| `ContextMeter`, `ContextRing` | How full the context window is |
| `Button`, `IconButton`, `Badge`, `Kbd`, `Picker` | Controls |

Everything that shows progress takes the same `status`: `queued`, `running`, `waiting`, `success`, `error` or `cancelled`. Props are documented in each file under `src/components`.

## Theming

Colors, fonts, radii and shadows are CSS variables in [`src/styles.css`](src/styles.css). They use affectUI's `--aui-` names, so its MIT components take on this theme if you add them. Override them on `:root`, and give each color a dark value too.

Dark mode follows a `dark` class or `data-theme="dark"` on any parent.

## Limits

- `Diff` has a unified view only. Neither it nor `CodeBlock` renders only the visible lines, so very large files will be slow.
- Highlighting is a small line-by-line tokenizer for TypeScript, JavaScript, JSON, Python, shell, YAML, Go and Rust. Pass highlighted lines to `CodeBlock` as `children` to use Shiki instead.

## Preview

```sh
npm install
npm run dev        # gallery and an example session
npm run build      # one HTML file: preview/dist/index.html
npm run typecheck
```
