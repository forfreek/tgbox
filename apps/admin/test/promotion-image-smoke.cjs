const path = require("node:path"),
  fs = require("node:fs");
const { createRequire } = require("node:module");
const { chromium, expect } = createRequire(path.resolve(__dirname, "../../web/package.json"))(
  "@playwright/test",
);
(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("https://media.test/**", (r) => r.fulfill({ status: 204 }));
    await page.goto("http://127.0.0.1:8797/promotions?tab=active");
    await page.getByRole("tab", { name: /投放中/ }).click();
    await page.getByRole("button", { name: "图片", exact: true }).first().click();
    const dialog = page.locator("[data-slot=dialog-popup]");
    await expect(dialog).toContainText("广告图片");
    const png = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 800;
      c.height = 500;
      const x = c.getContext("2d");
      x.fillStyle = "#047d8b";
      x.fillRect(0, 0, 800, 500);
      x.fillStyle = "#ffce64";
      x.fillRect(220, 80, 360, 240);
      return c.toDataURL("image/png").split(",")[1];
    });
    const upload = async () => {
      await dialog.locator("input[type=file]").setInputFiles({
        name: "image.png",
        mimeType: "image/png",
        buffer: Buffer.from(png, "base64"),
      });
      await expect(dialog.getByRole("button", { name: "保存图片", exact: true })).toBeEnabled();
    };
    await upload();
    fs.mkdirSync(path.resolve(__dirname, "../node_modules/.cache/image-qa"), { recursive: true });
    await page.screenshot({
      path: path.resolve(__dirname, "../node_modules/.cache/image-qa/desktop.png"),
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: path.resolve(__dirname, "../node_modules/.cache/image-qa/mobile.png"),
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await dialog.getByRole("button", { name: "保存图片", exact: true }).click();
    await expect(dialog).toBeHidden({ timeout: 30000 });
    await page.getByRole("button", { name: "图片", exact: true }).first().click();
    await expect(dialog.locator("img").first()).toHaveAttribute(
      "src",
      /^https:\/\/media.test\/promos\/admin\/1\//,
    );
    const old = await dialog.locator("img").first().getAttribute("src");
    await upload();
    await dialog.getByRole("button", { name: "保存图片", exact: true }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: "图片", exact: true }).first().click();
    expect(await dialog.locator("img").first().getAttribute("src")).not.toBe(old);
    await dialog.getByRole("button", { name: "移除图片", exact: true }).click();
    await expect(dialog.locator("img")).toHaveCount(0);
    await dialog.getByRole("button", { name: "保存图片", exact: true }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: "图片", exact: true }).first().click();
    await expect(dialog.locator("img")).toHaveCount(0);
    expect(errors).toEqual([]);
    console.log(
      "PASS: desktop/mobile preview, upload, versioned replacement, removal persisted, no page errors",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
