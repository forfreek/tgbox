import { FeaturedConfig } from "@tgbox/shared";
export const numberFields = [
  ["count", "展示数量", 2, 60],
  ["rotationHours", "轮换周期（小时）", 1, 168],
  ["categoryLimit", "单分类最多数量", 1, 60],
  ["quotas.channel", "频道占比（%）", 0, 100],
  ["quotas.bot", "机器人占比（%）", 0, 100],
  ["quotas.group", "群组占比（%）", 0, 100],
  ["display.desktopSpeed.0", "桌面第一行（px/s）", 5, 100],
  ["display.desktopSpeed.1", "桌面第二行（px/s）", 5, 100],
  ["display.mobileSpeed.0", "移动第一行（px/s）", 5, 60],
  ["display.mobileSpeed.1", "移动第二行（px/s）", 5, 60],
  ["display.resumeDelayMs", "触摸恢复等待（毫秒）", 500, 10000],
] as const;
export type NumberPath = (typeof numberFields)[number][0];
export function numberValue(config: FeaturedConfig, path: NumberPath): number {
  return path
    .split(".")
    .reduce<unknown>((value, key) => (value as Record<string, unknown>)[key], config) as number;
}
export function editNumber(
  config: FeaturedConfig,
  path: NumberPath,
  value: number,
): FeaturedConfig {
  const next = structuredClone(config);
  const parts = path.split(".");
  const key = parts.pop();
  const target = parts.reduce<unknown>(
    (item, name) => (item as Record<string, unknown>)[name],
    next,
  ) as Record<string, unknown>;
  if (key) target[key] = value;
  return next;
}
export function validateDraft(raw: unknown) {
  return FeaturedConfig.safeParse(raw);
}
