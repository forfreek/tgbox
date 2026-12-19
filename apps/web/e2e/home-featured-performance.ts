// Local lab only: same built assets, direct Static Assets baseline vs native HTMLRewriter.
// Run: TGBOX_E2E_BROWSER_CHANNEL=msedge node apps/web/e2e/home-featured-performance.ts
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { type Browser, chromium } from "@playwright/test";
import setup from "./home-featured-setup.ts";

declare global {
  interface Window {
    __featuredLab?: { lcp: number; cls: number; interactions: number[]; eventSupported: boolean };
  }
}

const root = path.resolve(import.meta.dirname, "..");
// Use one repeat for a smoke measurement; keep the five-repeat baseline by default.
const repeats = Number(process.env.TGBOX_FEATURED_PERF_REPEATS ?? "5");
assert.ok(Number.isInteger(repeats) && repeats >= 1 && repeats <= 5, "Repeats must be 1–5");
const work = path.join(root, "node_modules/.cache/home-featured-e2e");
const output =
  process.env.TGBOX_FEATURED_QA_DIR ?? path.join(tmpdir(), "tgbox-featured-performance");
await mkdir(output, { recursive: true });
const teardown = await setup();
const config = JSON.parse(await readFile(path.join(work, "wrangler.json"), "utf8"));
config.assets.run_worker_first = ["/api/*", "/r/*"];
const baselineConfig = path.join(work, "baseline.json");
await writeFile(baselineConfig, JSON.stringify(config));
const baseline = spawn(
  process.execPath,
  [
    path.join(root, "node_modules/wrangler/bin/wrangler.js"),
    "dev",
    "--local",
    "--ip",
    "127.0.0.1",
    "--port",
    "4330",
    "--config",
    baselineConfig,
    "--persist-to",
    path.join(work, "state"),
  ],
  { cwd: root, windowsHide: true, stdio: "ignore" },
);
let browser: Browser | undefined;
type Sample = {
  mode: string;
  route: string;
  width: number;
  ttfb: number;
  lcp: number;
  cls: number;
  interactionMax: number | null;
  animationRequests: number;
  requests: number;
  scriptMs: number;
  layoutMs: number;
};
const samples: Sample[] = [];
try {
  browser = await chromium.launch({
    channel: process.env.TGBOX_E2E_BROWSER_CHANNEL,
    headless: true,
  });
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (baseline.exitCode !== null) throw new Error("Baseline Worker exited");
    try {
      if ((await fetch("http://127.0.0.1:4330/")).status === 200) {
        ready = true;
        break;
      }
    } catch {
      /* Local startup. */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  assert.ok(ready, "Baseline ready");
  // Alternating mode order avoids assigning all warm-up cost to one variant.
  for (const width of [390, 1440])
    for (const route of ["/", "/zh-hant/", "/en/"])
      for (let repeat = 0; repeat < repeats; repeat++) {
        for (const mode of repeat % 2 ? ["featured", "static"] : ["static", "featured"]) {
          const context = await browser.newContext({ viewport: { width, height: 900 } });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (error) => errors.push(error.message));
          await page.route(/^https?:\/\/(?!127\.0\.0\.1:(?:4329|4330)\/)/, (route) =>
            route.request().resourceType() === "image"
              ? route.fulfill({
                  contentType: "image/svg+xml",
                  body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"/>',
                })
              : route.abort(),
          );
          let requests = 0;
          page.on("request", () => requests++);
          await page.addInitScript(() => {
            const metrics = {
              lcp: 0,
              cls: 0,
              interactions: [] as number[],
              eventSupported: PerformanceObserver.supportedEntryTypes.includes("event"),
            };
            window.__featuredLab = metrics;
            let session = 0;
            let start = 0;
            let last = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) metrics.lcp = entry.startTime;
            }).observe({ type: "largest-contentful-paint", buffered: true });
            new PerformanceObserver((list) => {
              for (const raw of list.getEntries()) {
                const e = raw as PerformanceEntry & { value: number; hadRecentInput: boolean };
                if (e.hadRecentInput) continue;
                if (!start || e.startTime - last > 1000 || e.startTime - start > 5000) {
                  start = e.startTime;
                  session = 0;
                }
                last = e.startTime;
                session += e.value;
                metrics.cls = Math.max(metrics.cls, session);
              }
            }).observe({ type: "layout-shift", buffered: true });
            if (metrics.eventSupported)
              new PerformanceObserver((list) => {
                for (const raw of list.getEntries())
                  if ((raw as PerformanceEntry & { interactionId: number }).interactionId)
                    metrics.interactions.push(raw.duration);
              }).observe({
                type: "event",
                buffered: true,
                durationThreshold: 16,
              } as PerformanceObserverInit);
          });
          const cdp = await context.newCDPSession(page);
          await cdp.send("Performance.enable");
          await page.goto(`http://127.0.0.1:${mode === "featured" ? 4329 : 4330}${route}`, {
            waitUntil: "networkidle",
          });
          assert.equal(
            await page.locator("[data-featured-row] a").count(),
            mode === "featured" ? 30 : 0,
          );
          await page.waitForTimeout(500);
          for (let click = 0; click < 4; click++) {
            await page.locator("[data-theme-toggle]").first().click();
            await page.waitForTimeout(80);
          }
          if (mode === "featured") {
            await page.locator("[data-home-featured]").scrollIntoViewIfNeeded();
            await page.locator("[data-featured-toggle]").click();
            await page.locator("[data-featured-toggle]").click();
          }
          await page.waitForTimeout(250);
          const before = requests;
          await page.mouse.move(0, 0);
          await page.waitForTimeout(1000);
          const result = await page.evaluate(() => {
            const m = window.__featuredLab;
            if (!m) throw new Error("Missing lab observer");
            const nav = performance.getEntriesByType(
              "navigation",
            )[0] as PerformanceNavigationTiming;
            return {
              ttfb: nav.responseStart - nav.startTime,
              lcp: m.lcp,
              cls: m.cls,
              interactionMax: m.interactions.length ? Math.max(...m.interactions) : null,
            };
          });
          const { metrics } = await cdp.send("Performance.getMetrics");
          const metric = (name: string) =>
            (metrics.find((m) => m.name === name)?.value ?? 0) * 1000;
          assert.deepEqual(errors, [], "Application page errors");
          assert.equal(requests - before, 0, "No requests during settled animation window");
          assert.ok(result.lcp > 0, "LCP observed");
          samples.push({
            mode,
            route,
            width,
            ...result,
            animationRequests: requests - before,
            requests,
            scriptMs: metric("ScriptDuration"),
            layoutMs: metric("LayoutDuration"),
          });
          await context.close();
        }
      }
  await writeFile(
    path.join(output, "samples.json"),
    JSON.stringify(
      {
        date: new Date().toISOString(),
        browser: browser.version(),
        repeats,
        environment:
          "loopback, unthrottled, fresh browser contexts; external images stubbed equally; scripted interaction latency is not field INP; ScriptDuration is browser CPU, not Workers CPU",
        samples,
      },
      null,
      2,
    ),
  );
  const median = (items: number[]) =>
    [...items].sort((a, b) => a - b)[Math.floor(items.length / 2)];
  const summary = [390, 1440].flatMap((width) =>
    ["static", "featured"].map((mode) => {
      const group = samples.filter((s) => s.width === width && s.mode === mode);
      const interactions = group.flatMap((s) =>
        s.interactionMax === null ? [] : [s.interactionMax],
      );
      return {
        width,
        mode,
        samples: group.length,
        ttfbMedianMs: median(group.map((s) => s.ttfb)),
        lcpMedianMs: median(group.map((s) => s.lcp)),
        clsMax: Math.max(...group.map((s) => s.cls)),
        interactionMaxMs: interactions.length ? Math.max(...interactions) : null,
        animationRequests: group.reduce((sum, s) => sum + s.animationRequests, 0),
        browserScriptMedianMs: median(group.map((s) => s.scriptMs)),
      };
    }),
  );
  console.log(JSON.stringify(summary, null, 2));
  await writeFile(path.join(output, "summary.json"), JSON.stringify(summary, null, 2));
} finally {
  await browser?.close();
  baseline.kill();
  teardown();
}
