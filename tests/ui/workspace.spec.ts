import { test, expect } from "@playwright/test";
import { createServer, type Server } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { build } from "esbuild";
import { snapshot } from "./snapshot";

let server: Server, url: string;
test.beforeAll(async () => {
  const bundle = await build({
    entryPoints: ["tests/ui/entry.tsx"],
    bundle: true,
    write: false,
    platform: "browser",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"test"' },
  });
  const css = await readFile(
    "app/admin/(protected)/business-development/business-development.css",
    "utf8",
  );
  server = createServer((req, res) => {
    if (req.url === "/bundle.js") {
      res.setHeader("Content-Type", "application/javascript");
      res.end(bundle.outputFiles[0].text);
      return;
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DeleDev component test</title><style>*{margin:0;padding:0}body{font-family:Arial,sans-serif;background:#f5f5f4;color:#171917}button,input,select,textarea{font:inherit}fieldset{border:0}button{border:0;background:transparent}main{padding:32px;margin-left:220px}aside{position:fixed;top:0;left:0;width:180px;height:100vh;background:#fff;border-right:1px solid #ddd;padding:20px}aside p{padding:14px 0;font-size:14px}.fixture-label{position:relative;z-index:1;padding:8px 12px;background:#172b20;color:white;font-size:11px}@media(max-width:810px){aside{display:none}main{margin:0;padding:20px}}${css}</style><div class="fixture-label">Component test harness · synthetic fixtures · no email sent</div><aside><strong>Dele</strong><p>Dashboard</p><p>Business Development</p><p>Profile</p><p>Projects</p><p>Blog</p></aside><main><div id="root"></div></main><script src="/bundle.js"></script></html>`,
    );
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  await mkdir(".impeccable/review", { recursive: true });
});
test.afterAll(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});
for (const width of [1440, 390])
  test(`workspace controls and layout at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 1000 });
    await page.route("**/api/bd*", async (route) => {
      if (route.request().method() === "POST")
        return route.fulfill({
          json: { error: "Synthetic test error: no changes were saved" },
          status: 400,
        });
      return route.fulfill({ json: snapshot });
    });
    await page.goto(url);
    await expect(
      page.getByRole("heading", { name: "Business Development", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Agents paused", { exact: true }),
    ).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({
      path: `.impeccable/review/${width === 1440 ? "desktop" : "mobile"}.png`,
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Lead pipeline", exact: true })
      .click();
    await expect(
      page.getByText("Synthetic example company", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Conversations", exact: true })
      .click();
    await page
      .getByRole("button", { name: /Synthetic API integration opportunity/ })
      .click();
    await expect(
      page.getByText("This is a synthetic email fixture.", { exact: false }),
    ).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({
      path: `.impeccable/review/${width === 1440 ? "desktop" : "mobile"}-conversation.png`,
      fullPage: true,
    });
    await page.getByRole("button", { name: "Resume automation" }).click();
    await expect(page.getByRole("alert")).toContainText("Synthetic test error");
    await page.getByRole("button", { name: "Meetings", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "No confirmed meetings yet" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await expect(page.getByLabel("Minimum project value (USD)")).toHaveValue(
      "5000",
    );
    await expect(page.getByLabel("Operating mode")).toHaveValue("simulation");
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({
      path: `.impeccable/review/${width === 1440 ? "desktop" : "mobile"}-settings.png`,
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });

for (const width of [1440, 390]) {
  test(`thread history stays scoped during delayed loads and failures at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const base = structuredClone(snapshot),
      first = base.conversations[0].id,
      second = "20000000-0000-4000-8000-000000000001";
    base.conversations.push({
      ...base.conversations[0],
      id: second,
      subject: "Second synthetic thread",
    });
    let failFirst = false;
    await page.route("**/api/bd*", async (route) => {
      const id = new URL(route.request().url()).searchParams.get("id");
      if (id === second)
        await new Promise((resolve) => setTimeout(resolve, 1200));
      if (id === first && failFirst)
        return route.fulfill({
          status: 500,
          json: { error: "Synthetic history load failed" },
        });
      const result = {
        ...base,
        messagesForConversation: id,
        messages:
          id === second
            ? [
                {
                  ...base.messages[0],
                  id: "second-message",
                  conversation_id: second,
                  body: "Distinct second-thread message",
                },
              ]
            : id === first
              ? base.messages
              : [],
      };
      await route.fulfill({ json: result });
    });
    await page.goto(url);
    await page
      .getByRole("button", { name: "Conversations", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: /Second synthetic thread/ }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: /Synthetic API integration opportunity/ })
      .click();
    await expect(
      page.getByText("This is a synthetic email fixture.", { exact: false }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Second synthetic thread/ }).click();
    await expect(
      page.getByText("Loading the selected conversation…"),
    ).toBeVisible();
    await expect(
      page.getByText("This is a synthetic email fixture.", { exact: false }),
    ).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({
      path: `.impeccable/review/${width === 1440 ? "desktop" : "mobile"}-conversation-loading.png`,
      fullPage: true,
    });
    await expect(
      page.getByText("Distinct second-thread message", { exact: true }),
    ).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({
      path: `.impeccable/review/${width === 1440 ? "desktop" : "mobile"}-conversation-settled.png`,
      fullPage: true,
    });
    failFirst = true;
    await page
      .getByRole("button", { name: /Synthetic API integration opportunity/ })
      .click();
    await expect(page.getByRole("alert")).toContainText(
      "Synthetic history load failed",
    );
    await expect(
      page.getByText("Distinct second-thread message", { exact: true }),
    ).toHaveCount(0);
  });
  test(`production activation and emergency settings stay truthful at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const base = structuredClone(snapshot);
    base.settings.mode = "production";
    base.settings.paused = false;
    let saved: Record<string, unknown> | undefined;
    await page.route("**/api/bd*", async (route) => {
      if (route.request().method() === "POST") {
        const input = route.request().postDataJSON();
        if (input.action === "emergency_stop") {
          base.settings.emergency_stop = true;
          base.settings.paused = true;
        }
        if (input.action === "settings") {
          saved = input.settings;
          base.settings = {
            ...base.settings,
            ...input.settings,
            emergency_stop: true,
          };
        }
        return route.fulfill({ json: { saved: true } });
      }
      return route.fulfill({ json: base });
    });
    await page.goto(url);
    await expect(
      page.getByText("Production held", { exact: true }),
    ).toBeVisible();
    const attention = page.getByRole("heading", {
      name: "Needs your attention",
    });
    if (width === 390)
      expect((await attention.boundingBox())!.y).toBeLessThan(850);
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({
      path: `.impeccable/review/${width === 1440 ? "desktop" : "mobile"}-production-held.png`,
      fullPage: true,
    });
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByLabel("Minimum project value (USD)").fill("7000");
    await page
      .getByRole("button", { name: "Emergency stop", exact: true })
      .click();
    await expect(
      page.getByText("Emergency stop active", { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByLabel("Emergency stop active")).toBeChecked();
    await expect(page.getByLabel("Minimum project value (USD)")).toHaveValue(
      "7000",
    );
    await page
      .getByRole("button", { name: "Save settings", exact: true })
      .click();
    await expect.poll(() => saved?.emergency_stop).toBe(true);
    expect(saved?.minimum_deal_usd).toBe(7000);
    await expect(page.getByLabel("Emergency stop active")).toBeChecked();
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({
      path: `.impeccable/review/${width === 1440 ? "desktop" : "mobile"}-settings-stopped.png`,
      fullPage: true,
    });
  });
}
