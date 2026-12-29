import { useEffect, useRef, useState } from "react";
import {
  AgentMessage, Approval, Button, ChangedFiles, Checkpoint, Composer, ContextMeter, ContextRing, CopyButton, Diff, DiffCount, IconButton,
  PaperclipIcon, Picker, PlusIcon, SessionList, TaskList, Terminal, Thinking, ToolCall, ToolGroup, UserMessage, CodeBlock, type ApprovalDecision, type Status,
} from "../src";
import * as data from "./data";

type Extra = { id: number; text: string; replied: boolean };

/** A working session: approve the command to see it run, or send a message. */
export function Harness() {
  const [session, setSession] = useState("webhook");
  const [model, setModel] = useState("opus");
  const [mode, setMode] = useState("edits");
  const [decision, setDecision] = useState<ApprovalDecision>();
  const [lines, setLines] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [attached, setAttached] = useState<string[]>([]);
  const [selected, setSelected] = useState("src/webhooks/handler.ts");
  const [extra, setExtra] = useState<Extra[]>([]);
  const log = useRef<HTMLDivElement>(null);

  const allowed = decision === "once" || decision === "always";
  const passed = allowed && lines > data.testRun.length;
  const testing = allowed && !passed && !stopped;
  const replying = extra.some((m) => !m.replied);
  const testStatus: Status = !decision ? "waiting" : passed ? "success" : testing ? "running" : "cancelled";

  useEffect(() => {
    if (!testing) return;
    const timer = window.setTimeout(() => setLines(lines + 1), 700);
    return () => window.clearTimeout(timer);
  }, [testing, lines]);
  useEffect(() => {
    if (!replying) return;
    const timer = window.setTimeout(() => setExtra((all) => all.map((m) => ({ ...m, replied: true }))), 1800);
    return () => window.clearTimeout(timer);
  }, [replying, extra.length]);

  // Start at the newest message and follow it
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    const toEnd = () => (el.scrollTop = el.scrollHeight);
    toEnd();
    const watch = new ResizeObserver(() => el.scrollHeight - el.scrollTop - el.clientHeight < 160 && toEnd());
    watch.observe(el.lastElementChild!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [extra.length, decision, session]);

  const used = data.context.reduce((n, p) => n + p.tokens, 0);
  return (
    <div className="harness">
      <div className="app">
        <aside>
          <SessionList sessions={data.sessions.map((s) => (s.id === "webhook" ? { ...s, status: passed ? "success" : testing ? "running" : decision ? "cancelled" : "waiting", when: "now" } : s))} activeId={session} onSelect={setSession} action={<Button icon={<PlusIcon />} onClick={() => setSession("new")}>New session</Button>} />
        </aside>
        <div className="chat">
          <div className="chat__log" ref={log} tabIndex={0} role="log" aria-label="Conversation">
            {session !== "webhook" && <div className="stack"><AgentMessage><p>Only "Fix duplicate webhook charges" has content in this preview.</p></AgentMessage></div>}
            <div className="stack" hidden={session !== "webhook"}>
              <UserMessage files={["src/webhooks/handler.ts"]}>Some customers get charged twice when Stripe retries a webhook. Find out why and fix it.</UserMessage>
              <Thinking duration={6400}>The handler checks whether the event exists, charges, then records it. Two deliveries that arrive together both pass the check before either one is recorded, so both charge. The check and the record need to be one step.</Thinking>
              <ToolGroup>
                <ToolCall name="Read" kind="read" summary="src/webhooks/handler.ts" status="success" result="41 lines" duration={120} />
                <ToolCall name="Grep" kind="search" summary="store.has|store.add" status="success" result="5 matches" duration={310} />
                <ToolCall name="Read" kind="read" summary="src/webhooks/store.ts" status="success" result="22 lines" duration={90} />
              </ToolGroup>
              <AgentMessage>
                <p>Two deliveries can both pass the <code>store.has</code> check before either one is saved, so each of them charges. I'll make claiming the event a single database write.</p>
              </AgentMessage>
              <Checkpoint label="Checkpoint before edits" onRestore={() => {}} />
              <Diff className="file-0" path="src/webhooks/handler.ts" patch={data.handlerPatch} />
              <ToolCall className="file-1" name="Edit" kind="edit" summary="src/webhooks/store.ts" status="success" result={<DiffCount added={4} removed={2} />} duration={180}>
                <Diff path="src/webhooks/store.ts" patch={data.storePatch} />
              </ToolCall>
              <ToolCall className="file-2" name="Write" kind="edit" summary="test/webhooks.test.ts" status="success" result={<DiffCount added={9} removed={0} />} duration={140}>
                <CodeBlock path="test/webhooks.test.ts" code={data.testCode} startLine={1} />
              </ToolCall>
              <Approval
                title="Run the tests?"
                reason="Runs every test file once and exits. It does not touch the network."
                alwaysScope="npm test in this project"
                decision={decision}
                onDecide={setDecision}
              >
                <CodeBlock code="npm test -- --run" lang="sh" />
              </Approval>
              {allowed && (
                <Terminal command="npm test -- --run" cwd="~/code/billing" status={testStatus} exitCode={passed ? 0 : undefined} output={data.testRun.slice(0, lines).join("")} onStop={() => setStopped(true)} />
              )}
              {passed && (
                <AgentMessage actions={<CopyButton text="A repeated webhook now charges once. All 21 tests pass." label="Copy message" />}>
                  <p><strong>A repeated webhook now charges once.</strong> All 21 tests pass, including a new one that sends the same event twice at the same moment.</p>
                  <ul>
                    <li><code>store.claim</code> saves the event and tells you if it was new, in one write.</li>
                    <li>If the charge fails, the claim is released so the next retry can go through.</li>
                  </ul>
                </AgentMessage>
              )}
              {(decision === "deny" || stopped) && <AgentMessage><p>I have not run the tests, so the fix is untested. The changes are in place if you want to run them yourself.</p></AgentMessage>}
              {extra.map((m) => (
                <div className="stack" key={m.id}>
                  <UserMessage>{m.text}</UserMessage>
                  {m.replied ? <AgentMessage><p>This is a preview without a model behind it, so I can't act on that.</p></AgentMessage> : <Thinking active />}
                </div>
              ))}
            </div>
          </div>
          <div className="chat__field">
            <Composer
              running={testing || replying}
              onStop={() => (testing ? setStopped(true) : setExtra((all) => all.map((m) => ({ ...m, replied: true }))))}
              onSubmit={(text) => {
                setExtra((all) => [...all, { id: all.length, text, replied: false }]);
                setAttached([]);
              }}
              files={attached}
              onRemoveFile={(path) => setAttached(attached.filter((f) => f !== path))}
              commands={data.commands}
              mentions={data.mentions}
              tools={
                <>
                  <IconButton label="Attach a file" onClick={() => setAttached(["src/billing/charge.ts"])}><PaperclipIcon /></IconButton>
                  <Picker label="Permission mode" options={data.modes} value={mode} onChange={setMode} side="top" />
                  <Picker label="Model" options={data.models} value={model} onChange={setModel} side="top" />
                </>
              }
              status={<ContextRing used={used} limit={200_000} />}
            />
          </div>
        </div>
        <aside>
          <TaskList
            tasks={[
              { id: "1", title: "Find why the charge runs twice", status: "success" },
              { id: "2", title: "Claim the event in one write", status: "success" },
              { id: "3", title: "Add a test with two deliveries at once", status: "success" },
              { id: "4", title: "Run the tests", status: testStatus },
            ]}
          />
          <ChangedFiles files={data.files} selected={selected} onSelect={(path) => {
              setSelected(path);
              log.current?.querySelector(`.file-${data.files.findIndex((f) => f.path === path)}`)?.scrollIntoView({ block: "nearest" });
            }} actions={<Button variant="primary" disabled={!passed}>Commit</Button>} />
          <ContextMeter parts={data.context} limit={200_000} />
        </aside>
      </div>
    </div>
  );
}
