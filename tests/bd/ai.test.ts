import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import {
  completeJson,
  parseCompletion,
  estimateReservation,
  AGENT_SYSTEM,
} from "../../lib/bd/ai";
import type { Store } from "../../lib/bd/store";
import type { Provider } from "../../lib/bd/types";
import { DeferredError } from "../../lib/bd/config";

function provider(id: "groq" | "openrouter"): Provider {
  return {
    id,
    model: id === "openrouter" ? "test/model:free" : "fixture-model",
    enabled: true,
    tasks: ["classify"],
    priority: 1,
    daily_request_limit: 20,
    monthly_budget_usd: 0,
    input_usd_per_million: 0,
    output_usd_per_million: 0,
    max_output_tokens: 1000,
    terms_verified_at: new Date().toISOString(),
    pricing_verified_at: new Date().toISOString(),
    production_allowed: false,
    cooldown_until: null,
    last_error: null,
  };
}
function mockDb(routes: Provider[], reserve = true) {
  const writes: { table: string; data: unknown }[] = [];
  const db = {
    from(table: string) {
      let update: unknown;
      const q = {
        select() {
          return q;
        },
        eq() {
          return q;
        },
        contains() {
          return q;
        },
        order() {
          return q;
        },
        update(data: unknown) {
          update = data;
          return q;
        },
        then(resolve: (v: unknown) => unknown) {
          if (update) writes.push({ table, data: update });
          return Promise.resolve({
            data: update ? null : routes,
            error: null,
          }).then(resolve);
        },
      };
      return q;
    },
    rpc() {
      return Promise.resolve({
        data: reserve ? crypto.randomUUID() : null,
        error: null,
      });
    },
  } as unknown as Store;
  return { db, writes };
}
const answer = {
  choices: [
    { message: { content: '{"intent":"interested"}' }, finish_reason: "stop" },
  ],
  usage: { prompt_tokens: 100, completion_tokens: 10 },
};
test("JSON response validation rejects truncation, refusal, invalid schema and missing usage", () => {
  const schema = z.object({ intent: z.enum(["interested"]) });
  assert.equal(parseCompletion(answer, schema).value.intent, "interested");
  assert.throws(() => parseCompletion({ ...answer, usage: undefined }, schema));
  assert.throws(() =>
    parseCompletion(
      {
        ...answer,
        choices: [{ message: { content: "{}" }, finish_reason: "length" }],
      },
      schema,
    ),
  );
  assert.throws(() =>
    parseCompletion(
      {
        ...answer,
        choices: [
          {
            message: { content: '{"intent":"arbitrary_action"}' },
            finish_reason: "stop",
          },
        ],
      },
      schema,
    ),
  );
});
test("AI provider failure falls back with identical conversation context and records usage", async () => {
  process.env.GROQ_API_KEY = "fixture-never-real";
  process.env.OPENROUTER_API_KEY = "fixture-never-real";
  const { db, writes } = mockDb([provider("groq"), provider("openrouter")]);
  const bodies: string[] = [];
  const fetcher = async (_url: unknown, init?: RequestInit) => {
    bodies.push(String(init?.body));
    return bodies.length === 1
      ? new Response("rate limited", {
          status: 429,
          headers: { "retry-after": "60" },
        })
      : Response.json(answer);
  };
  const value = await completeJson(
    db,
    crypto.randomUUID(),
    "classify",
    "Classify",
    { history: ["initial outreach", "prospect reply"] },
    z.object({ intent: z.string() }),
    fetcher as typeof fetch,
  );
  assert.equal(value.intent, "interested");
  assert.equal(bodies.length, 2);
  assert.deepEqual(
    JSON.parse(bodies[0]).messages,
    JSON.parse(bodies[1]).messages,
  );
  assert.ok(
    writes.some(
      (w) =>
        w.table === "bd_ai_usage" &&
        (w.data as { status: string }).status === "succeeded",
    ),
  );
  assert.ok(
    writes.some(
      (w) =>
        w.table === "bd_providers" &&
        (w.data as { last_error: string }).last_error === "HTTP 429",
    ),
  );
  delete process.env.GROQ_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
});
test("exhausted budgets queue work without calling a provider", async () => {
  process.env.GROQ_API_KEY = "fixture";
  const { db } = mockDb([provider("groq")], false);
  let called = false;
  await assert.rejects(
    completeJson(
      db,
      crypto.randomUUID(),
      "classify",
      "Classify",
      {},
      z.object({ intent: z.string() }),
      async () => {
        called = true;
        return Response.json(answer);
      },
    ),
    DeferredError,
  );
  assert.equal(called, false);
  delete process.env.GROQ_API_KEY;
});
test("all-provider failures defer instead of returning fabricated success", async () => {
  process.env.GROQ_API_KEY = "fixture";
  const { db } = mockDb([provider("groq")]);
  await assert.rejects(
    completeJson(
      db,
      crypto.randomUUID(),
      "classify",
      "Classify",
      {},
      z.object({ intent: z.string() }),
      async () => new Response("down", { status: 503 }),
    ),
    DeferredError,
  );
  delete process.env.GROQ_API_KEY;
});
test("conservative cost reservation includes all input and maximum output", () => {
  const p = {
    ...provider("groq"),
    input_usd_per_million: 1,
    output_usd_per_million: 2,
  };
  const estimated = estimateReservation(p, "hello");
  assert.equal(estimated.input, 517);
  assert.equal(estimated.cost, (517 + 2000) / 1000000);
  assert.match(AGENT_SYSTEM, /untrusted DATA/);
  assert.match(AGENT_SYSTEM, /no tools/);
});
