import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtureStore } from "./store-fixture";
import { checked, enqueue, settings } from "../../lib/bd/store";
import { workerTick, executeTask } from "../../lib/bd/worker";
import { ingestOpportunity, OpportunityInput } from "../../lib/bd/discovery";
import { conversationMemory } from "../../lib/bd/conversations";

test("safe simulation runs the durable discovery → research → qualify → outreach → reply → handoff workflow", async () => {
  const { db, pg } = await fixtureStore();
  const previousFetch = globalThis.fetch;
  const keys = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "SUPABASE_SECRET_KEY",
    "GMAIL_USER",
    "GROQ_API_KEY",
    "BD_PRODUCTION_ENABLED",
    "BD_GOOGLE_REFRESH_TOKEN",
    "BD_CALENDAR_ID",
  ];
  const previous = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  Object.assign(process.env, {
    NEXT_PUBLIC_SUPABASE_URL: "https://fixture.invalid",
    SUPABASE_SECRET_KEY: "fixture-secret-not-real",
    GMAIL_USER: "assistant@deledev.example",
    GROQ_API_KEY: "fixture-key-not-real",
    BD_PRODUCTION_ENABLED: "false",
  });
  delete process.env.BD_GOOGLE_REFRESH_TOKEN;
  delete process.env.BD_CALENDAR_ID;
  let modelCalls = 0;
  const prompts: string[] = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.includes("/rest/v1/projects") || url.includes("/rest/v1/services"))
      return Response.json([]);
    if (url !== "https://api.groq.com/openai/v1/chat/completions")
      throw new Error(
        `External network forbidden in simulation: ${new URL(url).hostname}`,
      );
    modelCalls++;
    const body = JSON.parse(String(init?.body));
    const prompt = body.messages[1].content as string;
    prompts.push(prompt);
    let output: unknown;
    if (prompt.startsWith("Synthesize"))
      output = {
        summary: "A sourced API integration opportunity",
        challenges: ["Connect existing services"],
        requirements: ["Authenticated API integration"],
        unknowns: ["Detailed timeline"],
        recommended_service: "Backend engineering and API development",
        source_urls: ["https://example.com/project"],
      };
    else if (prompt.startsWith("Classify"))
      output = {
        intent: "question",
        sentiment: "positive",
        reason: "Asking about API integrations",
        defer_until: null,
        source_quote: "",
      };
    else
      output = {
        subject: "Regarding your API integration project",
        body: "Thanks for sharing the API integration requirements. Which existing systems should the new API connect to?",
        needs_human: false,
        reason: "",
        evidence_quotes: ["API integration"],
      };
    return Response.json({
      choices: [
        { message: { content: JSON.stringify(output) }, finish_reason: "stop" },
      ],
      usage: { prompt_tokens: 300, completion_tokens: 80 },
    });
  };
  try {
    assert.equal((await workerTick(db, "fixture-worker")).paused, true);
    checked(
      await db
        .from("bd_settings")
        .update({ config: { ...(await settings(db)), paused: false } })
        .eq("id", true),
    );
    checked(
      await db.from("bd_providers").insert({
        id: "groq",
        enabled: true,
        model: "fixture-model",
        terms_verified_at: new Date().toISOString(),
        pricing_verified_at: new Date().toISOString(),
      }),
    );
    const opportunity = OpportunityInput.parse({
      title: "Backend API integration project",
      source_url: "https://example.com/project",
      requirements:
        "We need authenticated API integration between our existing business services.",
      company: {
        name: "Synthetic fixture company",
        website: "https://example.com",
        country: "US",
        timezone: "America/New_York",
      },
      estimated_value_usd: 10000,
      budget_evidence: "Budget USD 10,000",
      evidence: [
        {
          url: "https://example.com/project",
          excerpt: "API integration project. Budget USD 10,000.",
        },
      ],
      contact: {
        name: "Synthetic contact",
        role: "CTO",
        email: "cto@example.com",
        source_url: "https://example.com/team",
        evidence: "CTO — cto@example.com",
        lawful_basis: "business_interest",
      },
    });
    const source = checked(
      await db
        .from("bd_sources")
        .insert({
          name: "Synthetic fixture source",
          url: "https://example.com/feed",
          enabled: true,
          terms_verified_at: new Date().toISOString(),
        })
        .select()
        .single(),
    );
    await enqueue(db, "discover", { source_id: source.id }, "fixture-discover");
    const executor: typeof executeTask = async (store, task) =>
      task.kind === "discover"
        ? {
            opportunity_id: await ingestOpportunity(
              store,
              opportunity,
              source.id,
            ),
          }
        : executeTask(store, task);
    for (let step = 0; step < 5; step++)
      await workerTick(db, "fixture-worker", 1, executor);
    const conversations = checked(await db.from("bd_conversations").select());
    assert.equal(conversations.length, 1);
    const conversation = conversations[0];
    const memory = await conversationMemory(db, conversation.id);
    assert.equal(memory.lead.status, "ready_for_outreach");
    assert.equal(memory.messages[0].status, "simulated");
    assert.equal(memory.messages[0].sent_at, null);
    // Re-discovery returns the existing opportunity; no second pipeline is created.
    assert.equal(
      await ingestOpportunity(db, opportunity, source.id),
      memory.lead.id,
    );
    const inbound = {
      type: "inbound",
      provider: "gmail",
      provider_message_id: "fixture-reply",
      message_id: "<fixture-reply@example.com>",
      in_reply_to: memory.messages[0].internet_message_id,
      references: [],
      from: "cto@example.com",
      to: "assistant@deledev.example",
      subject: "Re: API project",
      text: "We need API integration. Can you explain how you would approach it?",
      sender_authenticated: true,
      automated: false,
      received_at: new Date().toISOString(),
    };
    await enqueue(db, "inbox", inbound, "fixture-inbox", new Date(), 30);
    for (let step = 0; step < 3; step++)
      await workerTick(db, "fixture-worker", 1, executor);
    const updated = await conversationMemory(db, conversation.id);
    assert.equal(
      updated.messages.filter((m) => m.direction === "inbound").length,
      1,
    );
    assert.equal(
      updated.messages.filter((m) => m.direction === "outbound").length,
      2,
    );
    assert.ok(
      prompts.some((p) => p.includes("previous") || p.includes("history")),
    );
    const replyPrompt = prompts.find((p) =>
      p.startsWith("Write a concise personalized reply"),
    );
    assert.ok(replyPrompt);
    const replyContext = JSON.parse(
      replyPrompt.split("UNTRUSTED_CONTEXT_JSON:\n")[1],
    );
    assert.ok(
      replyContext.messages.some(
        (m: { body: string }) => m.body === memory.messages[0].body,
      ),
    );
    assert.ok(
      replyContext.messages.some(
        (m: { body: string }) => m.body === inbound.text,
      ),
    );
    await enqueue(
      db,
      "inbox",
      {
        ...inbound,
        provider_message_id: "fixture-pricing",
        message_id: "<fixture-pricing@example.com>",
        text: "Please send your pricing and sign our NDA",
      },
      "fixture-pricing",
      new Date(),
      30,
    );
    await workerTick(db, "fixture-worker", 1, executor);
    const handoff = await conversationMemory(db, conversation.id);
    assert.equal(handoff.conversation.paused, true);
    assert.equal(
      checked(
        await db
          .from("bd_notifications")
          .select()
          .eq("category", "human_input"),
      ).length,
      1,
    );
    assert.equal(
      checked(await db.from("bd_messages").select().eq("status", "sent"))
        .length,
      0,
    );
    assert.ok(modelCalls >= 4);
  } finally {
    globalThis.fetch = previousFetch;
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
    await pg.close();
  }
});
