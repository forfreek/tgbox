import type { Page } from "@playwright/test";
import { expect, test } from "./test.ts";

const section = "[data-home-featured]";
const viewports = `${section} [data-featured-viewport]`;
const originals = `${section} [data-featured-row]`;
async function ready(page: Page, path = "/") {
  await page.goto(path);
  await page.locator(section).scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await expect(page.locator(`${viewports}[data-moving]`)).toHaveCount(2);
  await expect.poll(() => states(page)).toEqual(["running", "running"]);
}
async function states(page: Page) {
  return page
    .locator(`${section} .featured-belt`)
    .evaluateAll((belts) => belts.map((b) => b.getAnimations()[0]?.playState ?? "none"));
}
async function positions(page: Page) {
  return page
    .locator(`${section} .featured-belt`)
    .evaluateAll((belts) =>
      belts.map((b) => new DOMMatrixReadOnly(getComputedStyle(b).transform).m41),
    );
}
test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4329\/)/, (route) =>
    route.request().resourceType() === "image"
      ? route.fulfill({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"/>',
        })
      : route.abort(),
  );
});

for (const [path, heading, href] of [
  ["/", "精选资源", "/detail/featured_00/"],
  ["/zh-hant/", "精選資源", "/zh-hant/detail/featured_00/"],
  ["/en/", "Featured Resources", "/en/detail/featured_00/"],
] as const) {
  test(`server HTML and real detail navigation: ${path}`, async ({ page }) => {
    const response = await page.request.get(path);
    expect(await response.text()).toContain(`href="${href}"`);
    await ready(page, path);
    await expect(page.locator(section).getByRole("heading")).toHaveText(heading);
    await expect(page.locator(`${originals} a`)).toHaveCount(30);
    const first = page.locator(`${originals} a`).first();
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator("h1").first()).toBeVisible();
  });
}

test("recent listings show four extra desktop rows and expand in place on narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const latest = page.locator("[data-home-latest]");
  const cards = latest.locator("[data-entry-card]:visible");
  const toggle = latest.locator("button");
  await expect(cards).toHaveCount(28);
  await expect(toggle).toBeHidden();
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(cards).toHaveCount(12);
    await expect(toggle).toHaveAccessibleName("查看更多");
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(cards).toHaveCount(28);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(cards.nth(12).getByRole("link")).toBeFocused();
    await toggle.click();
    await expect(cards).toHaveCount(12);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`layout, themes and wrap coverage at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    await ready(page);
    const overflow = await page.locator(section).evaluate((element) => {
      const current = document.documentElement.scrollWidth;
      const box = element.getBoundingClientRect();
      (element as HTMLElement).hidden = true;
      const baseline = document.documentElement.scrollWidth;
      (element as HTMLElement).hidden = false;
      return { current, baseline, width: innerWidth, left: box.left, right: box.right };
    });
    // At 768px the existing header overflows by 2px, including with this section hidden.
    expect(overflow.current).toBeLessThanOrEqual(Math.max(overflow.width, overflow.baseline));
    expect(overflow.left).toBeGreaterThanOrEqual(0);
    expect(overflow.right).toBeLessThanOrEqual(overflow.width);
    for (const theme of ["light", "dark"]) {
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
        document.documentElement.classList.toggle("dark", value === "dark");
      }, theme);
      await page.emulateMedia({ colorScheme: theme as "light" | "dark" });
      const card = page.locator(`${originals} a`).first();
      const box = await card.boundingBox();
      expect(box?.width).toBeCloseTo(width < 640 ? 190 : 244, 2);
      expect(box?.height).toBeCloseTo(width < 640 ? 56 : 64, 2);
      await page.locator(section).screenshot({ path: info.outputPath(`${width}-${theme}.png`) });
    }
    const coverage = await page.locator(viewports).evaluateAll((rows) =>
      rows.every((row) => {
        const belt = row.querySelector<HTMLElement>(".featured-belt");
        const animation = belt?.getAnimations()[0];
        const duration = Number(animation?.effect?.getTiming().duration);
        if (!animation || !duration) return false;
        animation.pause();
        const box = row.getBoundingClientRect();
        for (const time of [duration - 1, duration + 1, duration * 1000 + 1]) {
          animation.currentTime = time;
          const cards = Array.from(row.querySelectorAll(".featured-card"), (card) =>
            card.getBoundingClientRect(),
          )
            .filter((card) => card.right >= box.left && card.left <= box.right)
            .sort((a, b) => a.left - b.left);
          const gap = Number.parseFloat(getComputedStyle(row).getPropertyValue("--featured-gap"));
          if (
            !cards.length ||
            (cards[0]?.left ?? Infinity) > box.left + gap + 1 ||
            (cards.at(-1)?.right ?? 0) < box.right - gap - 1
          )
            return false;
          for (let i = 1; i < cards.length; i++)
            if ((cards[i]?.left ?? Infinity) - (cards[i - 1]?.right ?? 0) > gap + 1) return false;
        }
        return true;
      }),
    );
    expect(coverage).toBe(true);
  });
}

test("mobile bottom navigation leaves both featured rows reachable after scrolling", async ({
  page,
}, info) => {
  for (const height of [667, 900]) {
    await page.setViewportSize({ width: 390, height });
    await ready(page);
    const nav = page.locator(".mobile-tab-bar");
    await expect(nav).toBeVisible();
    // Reproduce a row initially at the screen edge, where fixed navigation overlays content.
    await page.locator(section).evaluate((element) => element.scrollIntoView({ block: "end" }));
    const edgeBar = await nav.boundingBox();
    const edgeRow = await page.locator(viewports).last().boundingBox();
    expect(edgeBar && edgeRow && edgeRow.y + edgeRow.height > edgeBar.y).toBeTruthy();
    await page.mouse.wheel(0, 180);
    await expect
      .poll(async () => {
        const bar = await nav.boundingBox();
        const rows = await page.locator(viewports).evaluateAll((elements) =>
          elements.map((element) => ({
            top: element.getBoundingClientRect().top,
            bottom: element.getBoundingClientRect().bottom,
          })),
        );
        return Boolean(
          bar && rows.length === 2 && rows.every((row) => row.top >= 0 && row.bottom <= bar.y),
        );
      })
      .toBe(true);
    await page
      .locator(section)
      .screenshot({ path: info.outputPath(`mobile-${height}-after-scroll.png`) });
  }
});

test("opposite linear motion, no animation network requests, healthy page", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      !/^https:\/\/(www\.googletagmanager\.com|pagead2\.googlesyndication\.com)\//.test(
        message.location().url,
      )
    )
      errors.push(message.text());
  });
  await ready(page);
  await expect(page).toHaveTitle(/TG/);
  await expect(page.locator("body")).not.toContainText("Internal Server Error");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  const before = await positions(page);
  await page.waitForTimeout(400);
  const after = await positions(page);
  expect((after[0] ?? 0) - (before[0] ?? 0)).toBeLessThan(-5);
  expect((after[1] ?? 0) - (before[1] ?? 0)).toBeGreaterThan(5);
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});

test("hover, focus and persistent manual pause; visible keyboard originals only", async ({
  page,
}) => {
  await ready(page);
  await page.locator(viewports).first().hover();
  await expect.poll(() => states(page)).toEqual(["paused", "running"]);
  await page.mouse.move(0, 0);
  const first = page.locator(`${originals} a`).first();
  await first.focus();
  await expect.poll(() => states(page)).toEqual(["paused", "running"]);
  const visible = await first.evaluate((a) => {
    const box = a.getBoundingClientRect();
    const viewport = a.closest("[data-featured-viewport]")?.getBoundingClientRect();
    return viewport && box.left >= viewport.left - 1 && box.right <= viewport.right + 1;
  });
  expect(visible).toBe(true);
  await page.keyboard.press("Tab");
  await expect(page.locator(`${originals} a`).nth(1)).toBeFocused();
  expect(await page.locator("[data-featured-clone] a:not([tabindex='-1'])").count()).toBe(0);
  expect(await page.locator("[data-featured-clone]:not([aria-hidden='true'])").count()).toBe(0);
  await page.getByRole("button", { name: "暂停滚动", exact: true }).click();
  await page.mouse.move(0, 0);
  const before = await positions(page);
  await page.waitForTimeout(200);
  expect(await positions(page)).toEqual(before);
  await page.locator(viewports).first().hover();
  await page.mouse.move(0, 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => states(page)).toEqual(["none", "none"]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => states(page)).toEqual(["paused", "paused"]);
  await page.getByRole("button", { name: "继续滚动", exact: true }).click();
  await expect.poll(() => states(page)).toEqual(["running", "running"]);
});

test("drag wraps without link activation and resumes from the same position after the delay", async ({
  page,
}) => {
  await ready(page);
  await page.locator(`${originals} a`).first().focus();
  const box = await page.locator(viewports).first().boundingBox();
  if (!box) throw new Error("Missing viewport");
  await page.mouse.move(box.x + 300, box.y + box.height / 2);
  const before = await positions(page);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, box.y + box.height / 2, { steps: 10 });
  await page.mouse.up();
  const dragged = await positions(page);
  expect(Math.abs((dragged[0] ?? 0) - (before[0] ?? 0))).toBeGreaterThan(100);
  await expect(page).toHaveURL("http://127.0.0.1:4329/");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  expect((await positions(page))[0]).toBeCloseTo(dragged[0] ?? 0, 1);
  await expect.poll(() => states(page), { timeout: 4000 }).toEqual(["running", "running"]);
});

test("pointercancel releases a touch pause after the resume delay", async ({ page }) => {
  await ready(page);
  const row = page.locator(viewports).first();
  await row.dispatchEvent("pointerdown", {
    pointerId: 42,
    pointerType: "touch",
    isPrimary: true,
    button: 0,
    clientX: 100,
    clientY: 100,
  });
  await expect.poll(() => states(page)).toEqual(["paused", "running"]);
  await row.dispatchEvent("pointercancel", { pointerId: 42, pointerType: "touch" });
  await expect.poll(() => states(page), { timeout: 4000 }).toEqual(["running", "running"]);
});

test("reduced motion is a native static scroller; resize preserves phase", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(section).scrollIntoViewIfNeeded();
  expect(await states(page)).toEqual(["none", "none"]);
  await expect(page.locator("[data-featured-clone]")).toHaveCount(0);
  await page
    .locator(viewports)
    .first()
    .evaluate((row) => {
      row.scrollLeft = 200;
    });
  expect(
    await page
      .locator(viewports)
      .first()
      .evaluate((row) => row.scrollLeft),
  ).toBeGreaterThan(100);
  await expect(page.locator("[data-featured-toggle]")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(`${viewports}[data-moving]`)).toHaveCount(2);
  await page.getByRole("button", { name: "暂停滚动", exact: true }).click();
  await page.locator(`${section} .featured-belt`).evaluateAll((belts) => {
    for (const belt of belts) {
      const a = belt.getAnimations()[0];
      if (a) a.currentTime = Number(a.effect?.getTiming().duration) * 0.4;
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(async () =>
      page
        .locator(`${originals} a`)
        .first()
        .evaluate((a) => a.getBoundingClientRect().width),
    )
    .toBe(190);
  const phase = await page.locator(`${section} .featured-belt`).evaluateAll((belts) =>
    belts.map((b) => {
      const a = b.getAnimations()[0];
      return Number(a?.currentTime) / Number(a?.effect?.getTiming().duration);
    }),
  );
  for (const value of phase) expect(value).toBeCloseTo(0.4, 2);
});

test("offscreen tabs pause; admitted content survives expiry and removed components clean up", async ({
  page,
}) => {
  await ready(page);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => states(page)).toEqual(["paused", "paused"]);
  await page.locator(section).scrollIntoViewIfNeeded();
  await expect.poll(() => states(page)).toEqual(["running", "running"]);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => states(page)).toEqual(["paused", "paused"]);
  await page.evaluate(() => {
    delete (document as unknown as { hidden?: boolean }).hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => states(page)).toEqual(["running", "running"]);
  const expiry = await page.locator(section).getAttribute("data-featured-valid-until");
  await page.clock.setFixedTime(Number(expiry) + 1);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.locator(section)).toBeVisible();
  await expect.poll(() => states(page)).toEqual(["running", "running"]);
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
  );
  await expect(page.locator(section)).toBeVisible();
  await expect(page.locator(`${originals} a`)).toHaveCount(30);
  await page.locator(section).evaluate((element) => element.remove());
  await expect(page.locator(section)).toHaveCount(0);
});

test.describe("Chromium touch emulation (not a physical device)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("native horizontal gesture browses without opening a detail page", async ({
    page,
    context,
  }) => {
    await ready(page);
    const row = await page.locator(viewports).first().boundingBox();
    if (!row) throw new Error("Missing row");
    const cdp = await context.newCDPSession(page);
    const x = row.x + row.width * 0.8;
    const y = row.y + row.height / 2;
    const before = await positions(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 8; step++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x - step * 20, y }],
      });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const after = await positions(page);
    expect(Math.abs((after[0] ?? 0) - (before[0] ?? 0))).toBeGreaterThan(100);
    await expect(page).toHaveURL("http://127.0.0.1:4329/");
    await expect.poll(() => states(page), { timeout: 4000 }).toEqual(["running", "running"]);
  });
  test("native vertical gesture scrolls the page and cancels the row gesture", async ({
    page,
    context,
  }) => {
    await ready(page);
    const row = await page.locator(viewports).first().boundingBox();
    if (!row) throw new Error("Missing row");
    const cdp = await context.newCDPSession(page);
    const x = row.x + row.width / 2;
    const y = row.y + row.height / 2;
    const before = await page.evaluate(() => scrollY);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 8; step++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y - step * 15 }],
      });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 30);
    await expect(page).toHaveURL("http://127.0.0.1:4329/");
  });
});

test("manual pause survives a page lifecycle; removing the module cancels old animations", async ({
  page,
}) => {
  await ready(page);
  await page.getByRole("button", { name: "暂停滚动", exact: true }).click();
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect.poll(() => states(page)).toEqual(["paused", "paused"]);
  const idle = await page.locator(section).evaluate(async (element) => {
    const animations = Array.from(
      element.querySelectorAll(".featured-belt"),
      (belt) => belt.getAnimations()[0],
    );
    element.remove();
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    return animations.every((animation) => animation?.playState === "idle");
  });
  expect(idle).toBe(true);
});

test("without JavaScript the server links remain natively browsable", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4329\/)/, (route) => route.abort());
  await page.goto("http://127.0.0.1:4329/en/");
  await expect(page.locator(`${originals} a`)).toHaveCount(30);
  await expect(page.locator("[data-featured-clone]")).toHaveCount(0);
  await expect(page.locator("[data-featured-toggle]")).toBeHidden();
  const link = page.locator(`${originals} a`).nth(10);
  await link.focus();
  await expect(link).toBeInViewport();
  await context.close();
});

test("two-card fixture repeats enough groups to fill a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.route("http://127.0.0.1:4329/", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /(<ul\b[^>]*data-featured-row[^>]*>)([\s\S]*?)(<\/ul>)/g,
      (_match, start, content, end) =>
        `${start}${content.match(/<li>[\s\S]*?<\/li>/)?.[0] ?? ""}${end}`,
    );
    await route.fulfill({ response, body });
  });
  await ready(page);
  await expect(page.locator(`${originals} a`)).toHaveCount(2);
  const filled = await page.locator(viewports).evaluateAll((rows) =>
    rows.every((row) => {
      const belt = row.querySelector(".featured-belt");
      const group = row.querySelector("[data-featured-row]");
      return (
        belt &&
        group &&
        belt.getBoundingClientRect().width >=
          row.clientWidth + group.getBoundingClientRect().width * 2
      );
    }),
  );
  expect(filled).toBe(true);
});
