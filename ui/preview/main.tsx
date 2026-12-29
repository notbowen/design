import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import "./preview.css";
import {
  AgentList, AgentMessage, Approval, Badge, Button, ChangedFiles, Checkpoint, CodeBlock, Composer, ContextMeter, ContextRing, Diff, DiffCount, IconButton, Kbd, ListIcon,
  Picker, Plan, PlusIcon, Question, RetryIcon, SearchIcon, SessionList, StopIcon, TaskList, Terminal, Thinking, ToolCall, ToolGroup, UserMessage, type ApprovalDecision,
} from "../src";
import * as data from "./data";
import { Harness } from "./harness";

const loadedAt = Date.now();

function Demo({ name, children, about, wide }: { name: string; about: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="demo" data-wide={wide || undefined}>
      <h3>{name}</h3>
      <p>{about}</p>
      <div className="stack">{children}</div>
    </div>
  );
}

function Group({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="group wrap" id={id}><h2>{title}</h2><div className="grid">{children}</div></section>;
}

/** Shows a card that folds once decided, with a way back */
function Decided<T>({ children }: { children: (value: T | undefined, set: (value: T) => void) => ReactNode }) {
  const [value, set] = useState<T>();
  return <>{children(value, set)}{value !== undefined && <div><Button size="sm" variant="ghost" icon={<RetryIcon />} onClick={() => set(undefined)}>Show the card again</Button></div>}</>;
}

function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  useEffect(() => {
    const watch = new MutationObserver(() => setTheme(document.documentElement.dataset.theme));
    watch.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  const next = theme === "dark" ? "light" : "dark";
  return <Button onClick={() => (document.documentElement.dataset.theme = next)}>{`View in ${next}`}</Button>;
}

function App() {
  const [model, setModel] = useState("opus");
  const [active, setActive] = useState("webhook");
  const [verdict, setVerdict] = useState<"accepted" | "rejected">();
  const [undone, setUndone] = useState<string[]>([]);
  const [compacting, setCompacting] = useState(false);
  const [compacted, setCompacted] = useState(false);
  useEffect(() => {
    if (!compacting) return;
    const timer = window.setTimeout(() => (setCompacting(false), setCompacted(true)), 1600);
    return () => window.clearTimeout(timer);
  }, [compacting]);

  return (
    <>
      <header className="top wrap">
        <div>
          <h1>Bownt UI</h1>
          <p>React components for AI coding tools. This is an example session with made-up code: allow the command to watch it finish.</p>
        </div>
        <ThemeButton />
      </header>
      <main>
        <div className="wrap"><Harness /></div>
        <nav className="jump" aria-label="Components">
          <div className="wrap">
            <a href="#conversation">Conversation</a><a href="#tools">Tools and code</a><a href="#decisions">Decisions</a><a href="#progress">Progress</a><a href="#controls">Controls</a>
          </div>
        </nav>

        <Group id="conversation" title="Conversation">
          <Demo name="UserMessage, AgentMessage" about="Your message sits in a bubble with its files. The agent's reply is plain text on the page, with a caret while it streams.">
            <UserMessage files={["src/billing/charge.ts"]}>Why does this retry five times?</UserMessage>
            <AgentMessage streaming><p>The limit comes from <code>MAX_RETRIES</code> in <code>charge.ts</code>. Stripe already retries, so the two limits</p></AgentMessage>
          </Demo>
          <Demo name="Thinking" about="The agent's reasoning as one line. It opens to the full text.">
            <Thinking active label="Reading the retry logic" startedAt={loadedAt - 4000} />
            <Thinking duration={12_300} defaultOpen>Both the client and the queue retry. With five attempts each, one failed charge can be sent 25 times.</Thinking>
          </Demo>
          <Demo wide name="Composer" about="Grows with the text. Type / for commands and @ for files. Enter sends, Shift and Enter adds a line, and the button stops the agent while it works.">
            <Composer onSubmit={() => {}} commands={data.commands} mentions={data.mentions} tools={<Picker label="Model" options={data.models} value={model} onChange={setModel} side="top" />} status={<ContextRing used={168_000} limit={200_000} />} />
            <Composer running onStop={() => {}} onSubmit={() => {}} placeholder="Add something while it works" files={["src/billing/charge.ts", "docs/adr/0014-retry-policy-for-payment-providers.md"]} onRemoveFile={() => {}} />
          </Demo>
          <Demo name="Checkpoint" about="A saved state in the thread that you can go back to, or a note about the session.">
            <Checkpoint label="Checkpoint before edits" onRestore={() => {}} />
            <Checkpoint label="Context compacted, 168k to 75k tokens" icon={<ListIcon size={12} />} />
          </Demo>
          <Demo name="SessionList" about="The sidebar. Finished sessions stay quiet and the rest show their state.">
            <SessionList sessions={data.sessions} activeId={active} onSelect={setActive} />
          </Demo>
        </Group>

        <Group id="tools" title="Tools and code">
          <Demo name="ToolCall" about="One call in one line, with a live timer. A failed call opens by itself and offers a retry.">
            <ToolCall name="Grep" kind="search" summary="MAX_RETRIES" status="running" startedAt={loadedAt - 1200} />
            <ToolCall name="Edit" kind="edit" summary="src/billing/charge.ts" status="success" result={<DiffCount added={4} removed={1} />} duration={210} />
            <ToolCall name="Fetch" kind="web" summary="docs.stripe.com/webhooks" status="error" error="Timed out after 30 seconds." onRetry={() => {}} />
            <ToolCall name="Bash" kind="run" summary="git push origin fix/webhook-dedupe" status="waiting" />
          </Demo>
          <Demo name="ToolGroup" about="Folds a run of calls into one line, so the thread stays readable.">
            <ToolGroup defaultOpen>
              <ToolCall name="Read" kind="read" summary="src/billing/charge.ts" status="success" result="88 lines" duration={110} />
              <ToolCall name="Grep" kind="search" summary="charge(" status="success" result="7 matches" duration={260} />
              <ToolCall name="Bash" kind="run" summary="git log --oneline -5" status="success" duration={70}>
                <Terminal command="git log --oneline -5" status="success" exitCode={0} duration={70} output={"\x1b[33m9f2c1ab\x1b[0m Retry failed charges\n\x1b[33m41d07e3\x1b[0m Add webhook handler"} />
              </ToolCall>
            </ToolGroup>
          </Demo>
          <Demo wide name="Diff" about="Takes a unified diff. Syntax is colored and the words that changed are marked. Accept or reject per file.">
            <Diff path="src/billing/charge.ts" patch={data.chargePatch} decision={verdict} onDecide={setVerdict} />
            <Diff path="src/webhooks/store.ts" patch={data.storePatch} defaultOpen={false} />
          </Demo>
          <Demo name="Terminal" about="A command with its output, ANSI colors and exit code. Follows new output unless you scroll up.">
            <Terminal command="npm test -- --run test/webhooks.test.ts" output={data.failedRun} status="error" exitCode={1} duration={3_800} cwd="~/code/billing" />
            <Terminal command="npm run build" output={"vite v8.4.6 building for production...\ntransforming (412)"} status="running" startedAt={loadedAt - 2500} onStop={() => {}} />
          </Demo>
          <Demo name="CodeBlock" about="A snippet with optional line numbers and marked lines. Long files fold after 24 lines.">
            <CodeBlock path="test/webhooks.test.ts" code={data.testCode} startLine={1} marked={[7]} />
          </Demo>
        </Group>

        <Group id="decisions" title="Decisions">
          <Demo name="Approval" about="Asks before a risky step. With focus on the card, 1, 2 and 3 pick an answer. It then folds into one line.">
            <Decided<ApprovalDecision>>
              {(value, set) => (
                <Approval title="Delete the old events table?" risk="high" reason="Removes 48,210 rows from the staging database. This can't be undone." decision={value} onDecide={set}>
                  <CodeBlock code={'sqlite3 staging.db "drop table events_old"'} lang="sh" />
                </Approval>
              )}
            </Decided>
          </Demo>
          <Demo name="Question" about="A choice the agent can't make alone, with room for your own answer.">
            <Decided<string[]>>
              {(value, set) => (
                <Question
                  question="How long should processed events be kept?"
                  answer={value}
                  onAnswer={set}
                  options={[
                    { label: "30 days", description: "Longer than Stripe keeps retrying", recommended: true },
                    { label: "Forever", description: "The table grows by about 2,000 rows a day" },
                  ]}
                />
              )}
            </Decided>
          </Demo>
          <Demo wide name="Plan" about="What the agent intends to do, before it touches a file.">
            <Decided<"approved" | "revising">>
              {(value, set) => (
                <Plan
                  title="Charge once per webhook event"
                  decision={value}
                  onApprove={() => set("approved")}
                  onRevise={() => set("revising")}
                  steps={[
                    { title: "Claim each event in one write", detail: "Replace has and add in src/webhooks/store.ts with claim." },
                    { title: "Release the claim when a charge fails", detail: "So that the next retry can go through." },
                    { title: "Test two deliveries at the same moment", detail: "New file: test/webhooks.test.ts" },
                  ]}
                />
              )}
            </Decided>
          </Demo>
        </Group>

        <Group id="progress" title="Progress">
          <Demo name="TaskList" about="The agent's own to-do list.">
            <TaskList tasks={[{ id: "1", title: "Find why the charge runs twice", status: "success" }, { id: "2", title: "Claim the event in one write", status: "running" }, { id: "3", title: "Test two deliveries at once", status: "queued" }]} />
          </Demo>
          <Demo name="AgentList" about="Subagents at work: what each was asked, what it does now and what it has used.">
            <AgentList agents={data.agents(loadedAt)} onOpen={() => {}} />
          </Demo>
          <Demo name="ChangedFiles" about="Every file touched in the session, with an undo for each.">
            <ChangedFiles files={data.files.filter((f) => !undone.includes(f.path))} onSelect={() => {}} onUndo={(path) => setUndone([...undone, path])} actions={<><Button variant="primary">Commit</Button><Button>Open pull request</Button></>} />
          </Demo>
          <Demo name="ContextMeter, ContextRing" about="What fills the context window. The number turns amber at 80% and red at 95%.">
            <ContextMeter limit={200_000} compacting={compacting} onCompact={() => setCompacting(true)} parts={compacted ? data.context : [{ label: "System prompt and tools", tokens: 18_200 }, { label: "Project instructions", tokens: 4_100 }, { label: "Files read", tokens: 96_300 }, { label: "Conversation", tokens: 49_400 }]} />
            <div className="row"><ContextRing used={64_000} limit={200_000} /><ContextRing used={168_000} limit={200_000} /><ContextRing used={193_000} limit={200_000} /></div>
          </Demo>
        </Group>

        <Group id="controls" title="Controls">
          <Demo name="Button, IconButton" about="Three sizes: 24, 28 and 32 pixels, taller on touch screens.">
            <div className="row"><Button variant="primary">Commit</Button><Button icon={<PlusIcon />}>New session</Button><Button variant="ghost">Cancel</Button><Button variant="destructive">Discard changes</Button></div>
            <div className="row"><Button size="sm">Small</Button><Button>Medium</Button><Button size="lg">Large</Button><Button loading>Committing</Button><Button disabled>Disabled</Button><IconButton label="Search"><SearchIcon /></IconButton><IconButton label="Stop" variant="primary"><StopIcon /></IconButton></div>
          </Demo>
          <Demo name="Badge, Kbd, Picker" about="Tags, keys, and a compact select for models and modes.">
            <div className="row"><Badge>Draft</Badge><Badge tone="info">Running</Badge><Badge tone="success">Merged</Badge><Badge tone="warning">Needs you</Badge><Badge tone="danger">Failed</Badge></div>
            <div className="row"><Kbd keys={["⌘", "K"]} /><Kbd keys="Esc" /><Picker label="Model" options={data.models} value={model} onChange={setModel} side="top" /></div>
          </Demo>
        </Group>
        <footer className="end wrap">The visual style follows affectUI by Florian Höller, which is MIT licensed. Set in Bownt Sans and Bownt Mono.</footer>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
