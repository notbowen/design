import type { ChangedFile, ComposerItem, ContextPart, PickerOption, Session, Subagent } from "../src";

/* Made-up session: an agent fixes duplicate webhook charges in a small TypeScript service. */

export const sessions: Session[] = [
  { id: "webhook", title: "Fix duplicate webhook charges", status: "waiting", branch: "fix/webhook-dedupe", group: "Today" },
  { id: "search", title: "Add search to the invoice list", status: "running", branch: "feat/invoice-search", group: "Today" },
  { id: "node", title: "Upgrade to Node 24", status: "error", branch: "chore/node-24", group: "Today" },
  { id: "types", title: "Generate types from the API schema", status: "success", when: "Yesterday", branch: "feat/api-types", group: "Earlier" },
  { id: "readme", title: "Rewrite the setup guide", status: "success", when: "Mon", branch: "docs/setup", group: "Earlier" },
];

export const models: PickerOption[] = [
  { value: "opus", label: "Opus 5.6", description: "Long and difficult changes", hint: "200k" },
  { value: "sonnet", label: "Sonnet 5.6", description: "Everyday coding", hint: "200k" },
  { value: "haiku", label: "Haiku 5.5", description: "Quick edits and search", hint: "200k" },
];

export const modes: PickerOption[] = [
  { value: "ask", label: "Ask first", description: "Asks before edits and commands" },
  { value: "edits", label: "Accept edits", description: "Edits files, asks before commands" },
  { value: "plan", label: "Plan only", description: "Reads the code and changes nothing" },
];

export const commands: ComposerItem[] = [
  { value: "review", description: "Review the changes on this branch" },
  { value: "compact", description: "Summarize the session to free up context" },
  { value: "commit", description: "Commit the changes with a message" },
  { value: "test", description: "Run the tests for the changed files" },
];

export const mentions: ComposerItem[] = [
  { value: "src/webhooks/handler.ts" },
  { value: "src/webhooks/store.ts" },
  { value: "src/billing/charge.ts" },
  { value: "test/webhooks.test.ts" },
  { value: "package.json" },
];

export const handlerPatch = `@@ -12,9 +12,13 @@ export async function handleWebhook(req: Request)
   const event = await verify(req);
-  if (await store.has(event.id)) return ok();
-  await charge(event.data.invoice);
-  await store.add(event.id);
+  const claimed = await store.claim(event.id);
+  if (!claimed) return ok();
+  try {
+    await charge(event.data.invoice, { idempotencyKey: event.id });
+  } catch (error) {
+    await store.release(event.id);
+    throw error;
+  }
   return ok();
 }`;

export const storePatch = `@@ -4,6 +4,15 @@ import { db } from "../db";
-export async function has(id: string) {
-  return (await db.get("select 1 from events where id = ?", id)) != null;
+/** Returns false when another worker already took this event. */
+export async function claim(id: string) {
+  const row = await db.run("insert or ignore into events (id) values (?)", id);
+  return row.changes === 1;
 }`;

export const chargePatch = `@@ -8,7 +8,7 @@ import { stripe } from "./client";
 // Stripe retries failed webhooks by itself, so this stays low
-const MAX_RETRIES = 5;
+const MAX_RETRIES = 2;

 export async function charge(invoice: Invoice, options?: ChargeOptions) {
-  return retry(() => stripe.charges.create(toCharge(invoice)), MAX_RETRIES);
+  return retry(() => stripe.charges.create(toCharge(invoice), options), MAX_RETRIES);
 }`;

export const testCode = `import { expect, test, vi } from "vitest";
import { handleWebhook } from "../src/webhooks/handler";
import { charge } from "../src/billing/charge";

test("charges once when the same event arrives twice", async () => {
  const event = signed({ id: "evt_1042", amount: 4900 });
  await Promise.all([handleWebhook(event), handleWebhook(event)]);
  expect(charge).toHaveBeenCalledTimes(1);
});`;

export const files: ChangedFile[] = [
  { path: "src/webhooks/handler.ts", added: 8, removed: 3 },
  { path: "src/webhooks/store.ts", added: 4, removed: 2 },
  { path: "test/webhooks.test.ts", added: 9, removed: 0, change: "added" },
];

export const context: ContextPart[] = [
  { label: "System prompt and tools", tokens: 18_200 },
  { label: "Project instructions", tokens: 4_100 },
  { label: "Files read", tokens: 39_600 },
  { label: "Conversation", tokens: 12_900 },
];

export const agents = (now: number): Subagent[] => [
  { id: "a", name: "Explorer", task: "Find every place that charges a customer", status: "success", tools: 14, tokens: 31_400, duration: 48_000 },
  { id: "b", name: "Tester", task: "Write a test that sends the same event twice", status: "running", activity: "Reading test/helpers/signed.ts", tools: 6, tokens: 12_800, startedAt: now - 21_000 },
  { id: "c", name: "Reviewer", task: "Check the change for race conditions", status: "queued" },
];

const G = "\x1b[32m", D = "\x1b[2m", B = "\x1b[1m", X = "\x1b[0m";
export const testRun = [
  `${D} RUN  v4.0.8${X}\n\n`,
  ` ${G}✓${X} test/store.test.ts ${D}(6 tests) 41ms${X}\n`,
  ` ${G}✓${X} test/charge.test.ts ${D}(11 tests) 87ms${X}\n`,
  ` ${G}✓${X} test/webhooks.test.ts ${D}(4 tests) 133ms${X}\n\n`,
  `${B} Test Files${X}  ${G}3 passed${X} (3)\n${B}      Tests${X}  ${G}21 passed${X} (21)`,
];
export const failedRun = ` \x1b[31m✗${X} test/webhooks.test.ts ${D}(4 tests | \x1b[31m1 failed${X}${D})${X}\n   charges once when the same event arrives twice\n   \x1b[31mAssertionError: expected "charge" to be called 1 times, but got 2 times${X}`;
