import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "./test.ts";

test.use({ locale: "zh-CN" });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const locale = location.pathname.startsWith("/en/")
      ? "en"
      : location.pathname.startsWith("/zh-hant/")
        ? "zh-hant"
        : "zh";
    try {
      localStorage.setItem("locale", locale);
    } catch {}
  });
});

const config = (enabled = true, turnstileEnabled = false) => ({
  enabled,
  turnstileEnabled,
  sitekey: turnstileEnabled ? "test-key" : null,
  action: "entry_report",
});
async function api(page: Page, options: { enabled?: boolean; verification?: boolean } = {}) {
  await page.route("**/api/reports/config", (route) =>
    route.fulfill({ json: config(options.enabled ?? true, options.verification ?? false) }),
  );
  await page.route("**/api/reports/session", (route) => route.fulfill({ json: { ok: true } }));
  await page.route("**/api/reports/", (route) =>
    route.fulfill({ json: { ok: true, id: "report-test", duplicate: false } }),
  );
}
async function open(page: Page, path = "/detail/devnews_cn/", name = "报告失效") {
  await page.goto(path);
  const trigger = page.getByRole("button", { name, exact: true });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.hover();
  await expect(trigger.locator("xpath=ancestor::astro-island")).not.toHaveAttribute("ssr", "");
  await trigger.click();
  const dialog = page.locator("dialog.report-dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}
async function provider(page: Page) {
  await page.route(
    "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
    (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: `
    window.turnstile={ready:()=>{throw new Error('Remove async/defer before using turnstile.ready()');},render:(container,options)=>{
      window.reportTestOptions=options;const button=document.createElement('button');button.type='button';button.textContent='Complete verification';
      button.onclick=()=>options.callback('test-proof');container.appendChild(button);return 'test-widget';
    },remove:()=>{const el=document.querySelector('[data-report-verification]');if(el)el.replaceChildren();}};
  `,
      }),
  );
}
async function screenshot(page: Page, name: string) {
  const directory = process.env.TGBOX_E2E_ARTIFACT_DIR;
  if (directory) {
    mkdirSync(directory, { recursive: true });
    await page.screenshot({ path: `${directory}/${name}.png` });
  }
}

test("entry does not call API or provider before opening; disabled configuration never loads proof", async ({
  page,
}) => {
  let requests = 0,
    providers = 0;
  page.on("request", (request) => {
    if (request.url().includes("/api/reports")) requests++;
    if (request.url().includes("challenges.cloudflare.com")) providers++;
  });
  await api(page, { enabled: false });
  await page.goto("/detail/devnews_cn/");
  const trigger = page.getByRole("button", { name: "报告失效", exact: true });
  await trigger.scrollIntoViewIfNeeded();
  expect(requests).toBe(0);
  expect(providers).toBe(0);
  await expect(trigger.locator("xpath=ancestor::astro-island")).toHaveAttribute("ssr", "");
  await trigger.hover();
  await expect(trigger.locator("xpath=ancestor::astro-island")).not.toHaveAttribute("ssr", "");
  await trigger.click();
  const dialog = page.locator("dialog.report-dialog");
  await expect(dialog.getByText("反馈暂未开放，请稍后再试。")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "提交反馈" })).toBeDisabled();
  expect(providers).toBe(0);
  await expect(dialog.getByRole("link", { name: "通过机器人获取帮助" })).toHaveAttribute(
    "href",
    /^https:\/\/t\.me\//,
  );
});
test("keyboard focus stays in native dialog, missing reason blocks submit, Escape returns focus", async ({
  page,
}) => {
  let submissions = 0;
  await api(page);
  await page.route("**/api/reports/", (route) => {
    submissions++;
    return route.fulfill({ json: { ok: true } });
  });
  const dialog = await open(page);
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByRole("radio").first()).toBeFocused();
  expect(submissions).toBe(0);
  for (let i = 0; i < 10; i++) await page.keyboard.press("Tab");
  // Native dialogs allow Tab to browser chrome; background document controls remain inert.
  expect(
    await dialog.evaluate(
      (node) => document.activeElement === document.body || node.contains(document.activeElement),
    ),
  ).toBe(true);
  await dialog.getByRole("radio").first().focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "报告失效", exact: true })).toBeFocused();
});

test("cold first press is retained while the report island hydrates", async ({ page }) => {
  await api(page);
  await page.goto("/detail/devnews_cn/");
  const trigger = page.getByRole("button", { name: "报告失效", exact: true });
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger.locator("xpath=ancestor::astro-island")).toHaveAttribute("ssr", "");
  await trigger.evaluate((node) => (node as HTMLButtonElement).click());
  await expect(page.locator("dialog.report-dialog")).toBeVisible();
});
test("network retry keeps draft and idempotency key, success prevents another submit", async ({
  page,
}) => {
  await api(page);
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/reports/", async (route) => {
    sent.push(route.request().postDataJSON());
    if (sent.length === 1) return route.abort("failed");
    return route.fulfill({ json: { ok: true, id: "saved", duplicate: true } });
  });
  const dialog = await open(page);
  await dialog.getByLabel("链接无法打开").check();
  await dialog.getByLabel("补充说明（选填）").fill("链接打开后没有内容");
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("暂时无法连接，请重试。")).toBeVisible();
  await expect(dialog.getByLabel("补充说明（选填）")).toHaveValue("链接打开后没有内容");
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("反馈已收到，等待管理员核查。")).toBeVisible();
  expect(sent).toHaveLength(2);
  expect(sent[0]?.requestId).toBe(sent[1]?.requestId);
  await expect(dialog.getByRole("button", { name: "提交反馈" })).toHaveCount(0);
});
test("server configuration change preserves draft and requires the newly enabled verification", async ({
  page,
}) => {
  await api(page);
  await provider(page);
  let configs = 0;
  await page.route("**/api/reports/config", (route) =>
    route.fulfill({ json: config(true, configs++ > 0) }),
  );
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/reports/", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({
      status: sent.length === 1 ? 409 : 200,
      json:
        sent.length === 1
          ? { ok: false, error: "configuration_changed" }
          : { ok: true, id: "saved" },
    });
  });
  const dialog = await open(page);
  await dialog.getByLabel("用户名指向其他内容").check();
  await dialog.getByLabel("补充说明（选填）").fill("changed target");
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("反馈规则已更新，请检查验证要求后重新提交。")).toBeVisible();
  await expect(dialog.getByLabel("补充说明（选填）")).toHaveValue("changed target");
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("请先完成验证，再提交反馈。")).toBeVisible();
  expect(sent).toHaveLength(1);
  await dialog.getByRole("button", { name: "Complete verification" }).click();
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("反馈已收到，等待管理员核查。")).toBeVisible();
  expect(sent[1]?.turnstileToken).toBe("test-proof");
  expect(sent[0]?.requestId).toBe(sent[1]?.requestId);
});
test("verification failure offers retry/help; switching it off removes the widget", async ({
  page,
}) => {
  await api(page, { verification: true });
  await page.route("https://challenges.cloudflare.com/**", (route) => route.abort());
  const dialog = await open(page);
  await expect(dialog.getByText("验证暂不可用，请重试或通过机器人获取帮助。")).toBeVisible();
  await page.route("**/api/reports/config", (route) => route.fulfill({ json: config() }));
  await dialog.getByRole("button", { name: "重试", exact: true }).click();
  await expect(dialog.locator("[data-report-verification]")).toHaveCount(0);
  await dialog.getByLabel("其他问题").check();
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("反馈已收到，等待管理员核查。")).toBeVisible();
});
test("expired proof cannot be submitted", async ({ page }) => {
  await api(page, { verification: true });
  await provider(page);
  const dialog = await open(page);
  await dialog.getByRole("button", { name: "Complete verification" }).click();
  await page.evaluate(() => {
    (window as Window & { reportTestOptions?: Record<string, () => void> }).reportTestOptions?.[
      "expired-callback"
    ]?.();
  });
  await expect(dialog.getByText("验证已过期，请重新验证。")).toBeVisible();
  await dialog.getByLabel("其他问题").check();
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("请先完成验证，再提交反馈。")).toBeVisible();
});
for (const [prefix, trigger, title, reason, note] of [
  ["", "报告失效", "报告内容失效", "链接无法打开", "补充说明（选填）"],
  ["/zh-hant", "回報失效", "回報內容失效", "連結無法開啟", "補充說明（選填）"],
  [
    "/en",
    "Report unavailable",
    "Report unavailable content",
    "The link does not open",
    "Additional details (optional)",
  ],
] as const)
  test(`localized form and mobile layout ${prefix || "zh"}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ colorScheme: "dark" });
    await api(page, { verification: true });
    await provider(page);
    const dialog = await open(page, `${prefix}/detail/devnews_cn/`, trigger);
    await expect(dialog.getByRole("heading", { name: title })).toBeVisible();
    await dialog.getByLabel(reason).check();
    await dialog.getByLabel(note).fill("test");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    expect(
      await page.evaluate(
        () => (window as Window & { reportTestOptions?: { size: string } }).reportTestOptions?.size,
      ),
    ).toBe("compact");
    expect(errors).toEqual([]);
    await screenshot(page, `report-mobile-${prefix ? prefix.slice(1) : "zh"}`);
    await dialog.locator('button[type="submit"]').scrollIntoViewIfNeeded();
    await expect(dialog.locator('button[type="submit"]')).toBeVisible();
  });
test("desktop light form keeps existing actions and has no runtime errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await api(page);
  const dialog = await open(page);
  await expect(page).toHaveTitle(/开发者日报/);
  await expect(dialog.getByText("@devnews_cn")).toBeVisible();
  await expect(page.locator("astro-dev-overlay")).toHaveCount(0);
  await dialog.getByLabel("链接无法打开").check();
  await screenshot(page, "report-desktop-light");
  expect(errors).toEqual([]);
  await dialog.getByRole("button", { name: "取消", exact: true }).click();
  await expect(page.getByRole("link", { name: "直达", exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "分享", exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "报告失效", exact: true }).scrollIntoViewIfNeeded();
  await screenshot(page, "report-entry-desktop");
});
test("Mini App compact card posts signed launch header and snapshot entry ID", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await api(page);
  const sent: { body: Record<string, unknown>; header: string | undefined }[] = [];
  await page.route("**/api/app/reports", (route) => {
    sent.push({
      body: route.request().postDataJSON(),
      header: route.request().headers()["x-telegram-init-data"],
    });
    return route.fulfill({ json: { ok: true, id: "mini-report" } });
  });
  await page.goto("/app/#tgWebAppData=signed-test-launch");
  const trigger = page.getByRole("button", { name: /报告失效 ·/ }).first();
  await expect(trigger).toBeVisible();
  await trigger.click();
  const dialog = page.locator("dialog.report-dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("其他问题").check();
  await dialog.getByLabel("补充说明（选填）").fill("miniapp report");
  await screenshot(page, "report-miniapp");
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("反馈已收到，等待管理员核查。")).toBeVisible();
  expect(sent[0]?.header).toBe("signed-test-launch");
  expect(sent[0]?.body.entryId).toEqual(expect.any(Number));
  expect(sent[0]?.body).not.toHaveProperty("userId");
});
test("legacy Mini App data without report ID directs to details instead of guessing an ID", async ({
  page,
}) => {
  await api(page);
  await page.route("**/data/app-browse.json", (route) =>
    route.fulfill({
      json: {
        entries: [
          {
            username: "devnews_cn",
            kind: "channel",
            title: "Legacy",
            members: null,
            avatarUrl: null,
            promo: null,
          },
        ],
        banners: [],
        announcements: [],
      },
    }),
  );
  await page.goto("/app/");
  await page.getByRole("button", { name: "报告失效 · Legacy" }).click();
  const dialog = page.locator("dialog.report-dialog");
  await expect(dialog.getByText(/资源信息已更新/)).toBeVisible();
  await expect(dialog.getByRole("link", { name: "打开资源详情" })).toHaveAttribute(
    "href",
    "/detail/devnews_cn/",
  );
  await expect(dialog.getByRole("button", { name: "提交反馈" })).toBeDisabled();
});

test("Mini App Pagefind results retain the report target", async ({ page }) => {
  await api(page);
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/reports/", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({ json: { ok: true, id: "search-report" } });
  });
  await page.goto("/app/");
  await page.locator("#app-browse-search").fill("开发者日报");
  await page.getByRole("button", { name: /报告失效 · 开发者日报/ }).click();
  const dialog = page.locator("dialog.report-dialog");
  await dialog.getByLabel("其他问题").check();
  await dialog.getByRole("button", { name: "提交反馈" }).click();
  await expect(dialog.getByText("反馈已收到，等待管理员核查。")).toBeVisible();
  expect(sent[0]?.entryId).toEqual(expect.any(Number));
  expect(sent[0]?.expectedUsername).toBe("devnews_cn");
});

test("Mini App BackButton closes the report rather than navigating away", async ({ page }) => {
  await api(page);
  await page.route("https://telegram.org/js/telegram-web-app.js", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
    window.Telegram={WebApp:{initData:'signed-test-launch',colorScheme:'dark',themeParams:{},ready(){},expand(){},onEvent(){},offEvent(){},
      BackButton:{show(){},hide(){},onClick(callback){window.reportBack=callback;},offClick(callback){if(window.reportBack===callback)window.reportBack=null;}}}};
  `,
    }),
  );
  await page.goto("/app/#tgWebAppData=signed-test-launch");
  await page
    .getByRole("button", { name: /报告失效 ·/ })
    .first()
    .click();
  await expect(page.locator("dialog.report-dialog")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => typeof (window as Window & { reportBack?: () => void }).reportBack),
    )
    .toBe("function");
  await page.evaluate(() => (window as Window & { reportBack?: () => void }).reportBack?.());
  await expect(page.locator("dialog.report-dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/app\/#tgWebAppData=/);
});
