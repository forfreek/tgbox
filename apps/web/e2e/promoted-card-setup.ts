import { devSiteData } from "../src/lib/dev-site-data.ts";
import setup from "./global-setup.ts";

export default async function promotedCardSetup() {
  for (const entry of devSiteData.entries.filter((entry) => entry.kind === "channel")) {
    entry.promo = "pin";
    entry.title =
      entry.username === "telegram"
        ? "海搜 Telegram 资源搜索与发现"
        : "Telegram community discovery and resource search";
    entry.descriptionZh =
      "查找 Telegram 频道、群组与机器人，浏览公开简介，发现适合你的社区和实用资源。";
    entry.descriptionEn =
      "Discover Telegram channels, groups and bots, explore public profiles and find useful communities and resources.";
  }
  return setup();
}
