import { devSiteData } from "../src/lib/dev-site-data.ts";
import setup from "./global-setup.ts";

export default async function bannerSetup() {
  devSiteData.promos = Array.from({ length: 3 }, (_, index) => ({
    id: String(index + 1),
    title: "简体广告标题",
    subtitle: "快速搜索 Telegram 各类资源",
    translations: {
      "zh-hant": { title: "繁體廣告標題", subtitle: "快速搜尋 Telegram 各類資源" },
      en: {
        title: "Search Telegram communities and useful resources",
        subtitle:
          "Find channels, groups and bots with detailed descriptions and helpful discovery tools.",
      },
    },
    href: "https://example.com/",
    imageUrl:
      index === 0
        ? "https://banner.test/image.webp"
        : index === 1
          ? "https://banner.test/missing.webp"
          : null,
    sponsored: true,
  }));
  return setup();
}
