// Run only against prepare-entry-report-smoke.cjs's isolated loopback fixture.
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { createRequire } = require("node:module");
const { chromium, expect } = createRequire(path.resolve(__dirname, "../../web/package.json"))(
  "@playwright/test",
);
const target = "http://127.0.0.1:8795/entry-reports";
const evidence = path.join(os.tmpdir(), "tgbox-entry-report-admin-qa");
fs.mkdirSync(evidence, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: process.env.TGBOX_E2E_BROWSER_CHANNEL });
  const errors = [],
    checks = [],
    responses = [],
    requests = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      colorScheme: "dark",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => {
      if (r.url().includes("/_serverFn/")) requests.push(r);
    });
    page.on("response", (r) => {
      if (r.url().includes("/_serverFn/")) responses.push(r);
    });
    await page.route("**/favicon.ico", (r) => r.fulfill({ status: 204 }));
    await page.goto(target);
    await expect(page).toHaveTitle("TGsearch · 管理后台");
    await expect(page.getByRole("heading", { name: "失效反馈", exact: true })).toBeVisible();
    await expect(page.getByRole("row")).toHaveCount(26);
    await expect(page.locator("vite-error-overlay")).toHaveCount(0);
    await page.screenshot({ path: path.join(evidence, "reports-desktop.png"), fullPage: false });
    checks.push("route identity, actual D1 25 groups, meaningful render, no overlay");
    await page.getByRole("button", { name: "下一页", exact: true }).click();
    await expect(page.getByRole("row")).toHaveCount(3);
    await page.getByRole("button", { name: "上一页", exact: true }).click();
    await page.getByRole("button", { name: "查看 @report_27", exact: true }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "plain text" })).toHaveCount(25);
    await page
      .getByRole("navigation", { name: "反馈分页" })
      .last()
      .getByRole("button", { name: "下一页", exact: true })
      .click();
    await expect(page.getByRole("listitem").filter({ hasText: "plain text" })).toHaveCount(2);
    await expect(page.locator("script").filter({ hasText: "plain text" })).toHaveCount(0);
    checks.push("group and detail pagination 25+2, report HTML stays plain text");
    await page.getByLabel("处理说明", { exact: true }).fill("已核查，记录处理结果");
    await page.getByRole("button", { name: "标记已解决", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "已处理 27 条" })).toBeVisible();
    await page.getByRole("button", { name: "标记已解决", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "本批已由管理员处理" })).toBeVisible();
    await page.getByRole("button", { name: "已解决", exact: true }).click();
    await expect(page.getByRole("row")).toHaveCount(2);
    await page.getByRole("button", { name: "查看 @report_27", exact: true }).click();
    await expect(
      page.getByRole("listitem").filter({ hasText: "已核查，记录处理结果" }),
    ).toHaveCount(25);
    checks.push("authenticated resolution, repeat handling no-op, persisted actor/explanation");
    await page.getByRole("button", { name: "功能设置", exact: true }).click();
    const form = page.getByRole("form", { name: "失效反馈配置", exact: true });
    await expect(form.getByRole("switch", { name: "允许提交失效反馈" })).not.toBeChecked();
    const values = {
      telegramDaily: 5,
      anonymousDaily: 2,
      ipDaily: 20,
      globalDaily: 100,
      cooldownMs: 60000,
      ipPerMinute: 5,
      globalPerMinute: 50,
    };
    for (const [key, v] of Object.entries(values))
      await form.locator(`[name=${key}]`).fill(String(v));
    await form.locator("[name=sitekey]").fill("test-public-sitekey");
    await form.locator("[name=origins]").fill("https://site.example");
    await form.getByRole("switch", { name: "允许提交失效反馈" }).click();
    await form.getByRole("switch", { name: "启用Cloudflare验证码" }).click();
    await form.getByRole("button", { name: "保存配置", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "配置已保存" })).toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "功能设置", exact: true }).click();
    await expect(form.getByRole("switch", { name: "启用Cloudflare验证码" })).toBeChecked();
    await form.getByRole("switch", { name: "启用Cloudflare验证码" }).click();
    await form.getByRole("button", { name: "保存配置", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "配置已保存" })).toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "功能设置", exact: true }).click();
    await expect(form.getByRole("switch", { name: "启用Cloudflare验证码" })).not.toBeChecked();
    await expect(form.getByRole("switch", { name: "允许提交失效反馈" })).toBeChecked();
    for (const [key, v] of Object.entries(values))
      await expect(form.locator(`[name=${key}]`)).toHaveValue(String(v));
    await form.getByRole("switch", { name: "允许提交失效反馈" }).click();
    await form.getByRole("button", { name: "保存配置", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "配置已保存" })).toBeVisible();
    checks.push(
      "separate feature/captcha switches persist across reload; disabling captcha preserves all quotas",
    );
    for (const response of responses) {
      const body = await response.text().catch(() => "");
      expect(body).not.toContain("i".repeat(32));
      expect(body).not.toContain("s".repeat(32));
      expect(body).not.toContain("local-test-turnstile-secret");
      expect(body).not.toContain("legacy-secret-not-returned");
    }
    checks.push("server responses omit deployment secret values");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(evidence, "settings-mobile.png"), fullPage: true });
    await page.getByRole("button", { name: "待处理", exact: true }).click();
    await expect(page.getByRole("row")).toHaveCount(26);
    const region = page.getByRole("region", { name: "失效反馈汇总" });
    await region.focus();
    await page.keyboard.press("ArrowRight");
    await page.screenshot({ path: path.join(evidence, "reports-mobile.png"), fullPage: false });
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    }
    checks.push(
      "390/320px page containment, scrollable named table region and screenshot evidence",
    );
    expect(errors).toEqual([]);
    fs.writeFileSync(
      path.join(evidence, "requests.json"),
      JSON.stringify(
        requests.map((r) => ({
          url: r.url(),
          method: r.method(),
          headers: r.headers(),
          body: r.postData(),
        })),
        null,
        2,
      ),
    );
    fs.writeFileSync(
      path.join(evidence, "result.json"),
      JSON.stringify({ target, checks, errors }, null, 2),
    );
    console.log(JSON.stringify({ checks, errors, evidence }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
